// A-Cash wallet connection layer.
// Uses MetaMask Embedded Wallets Web SDK v11 (Sapphire Mainnet).
// The SDK supplies an EIP-1193 provider; the existing Web3.js USDC checkout
// and backend verification continue to use that provider unchanged.
let Web3Auth = null;
let WEB3AUTH_NETWORK = null;
let AUTH_CONNECTION = null;
let WALLET_CONNECTORS = null;

const CLIENT_ID = "BBz0IJyAaEtpuvtTvctpw6RsxgfyqxjIaDT0_559FAWxwjDvOxLRMT8ryjFknT35egewIFIqTPeOiKKewaOhEsk";
let web3auth = null;
let initError = null;

async function initialize() {
  try {
    // Load the current v11 SDK at runtime so a CDN failure can fall back
    // to the existing injected-wallet path without breaking page startup.
    ({ Web3Auth, WEB3AUTH_NETWORK, AUTH_CONNECTION, WALLET_CONNECTORS } = await import("https://esm.sh/@web3auth/modal@11?bundle"));
    web3auth = new Web3Auth({
      clientId: CLIENT_ID,
      web3AuthNetwork: WEB3AUTH_NETWORK.SAPPHIRE_MAINNET,
      // Keep the SDK wallet picker focused on external wallets. Email is handled
      // by the dedicated "Continue with Email" button through connectTo().
      modalConfig: {
        connectors: {
          [WALLET_CONNECTORS.AUTH]: {
            label: "auth",
            showOnModal: false,
            loginMethods: {
              email_passwordless: {
                name: "email passwordless login",
                showOnModal: false
              }
            }
          }
        }
      }
    });
    await web3auth.init();
    return web3auth;
  } catch (error) {
    initError = error;
    console.error("A-Cash Embedded Wallet SDK initialization failed:", error);
    return null;
  }
}

const ready = initialize();

async function getProvider() {
  await ready;
  if (web3auth?.connected) {
    return web3auth.connection?.ethereumProvider ?? null;
  }
  // Existing injected wallet sessions remain usable without being replaced.
  if (window.ethereum) {
    try {
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts?.length) return window.ethereum;
    } catch (_) {}
  }
  return null;
}

async function connect(mode = "email", email = "") {
  await ready;

  if (mode === "email" && web3auth) {
    // Force the same passwordless email connection for first-time and returning customers.
    // The same email identity reconnects to the same embedded wallet.
    const connection = await web3auth.connectTo(WALLET_CONNECTORS.AUTH, {
      authConnection: AUTH_CONNECTION.EMAIL_PASSWORDLESS,
      extraLoginOptions: { login_hint: email }
    });
    if (!connection) throw new Error("Email sign-in was cancelled.");
    const provider = web3auth.connection?.ethereumProvider;
    if (!provider) throw new Error("Email sign-in did not provide an EVM wallet.");
    window.dispatchEvent(new CustomEvent("acashwallet:connected", { detail: { provider } }));
    return provider;
  }

  // Existing injected wallets connect directly. If no injected wallet is present,
  // show the SDK wallet selector for supported external wallets (including MetaMask Connect).
  if (mode === "external" && window.ethereum) {
    await window.ethereum.request({ method: "eth_requestAccounts" });
    window.dispatchEvent(new CustomEvent("acashwallet:connected", { detail: { provider: window.ethereum } }));
    return window.ethereum;
  }

  if (web3auth) {
    const connection = await web3auth.connect();
    if (!connection) throw new Error("Wallet connection was cancelled.");
    const provider = web3auth.connection?.ethereumProvider;
    if (!provider) throw new Error("The selected wallet did not provide an EVM account.");
    window.dispatchEvent(new CustomEvent("acashwallet:connected", { detail: { provider } }));
    return provider;
  }

  // SDK fallback preserves the legacy injected-wallet route if the SDK CDN is unavailable.
  if (window.ethereum) {
    await window.ethereum.request({ method: "eth_requestAccounts" });
    window.dispatchEvent(new CustomEvent("acashwallet:connected", { detail: { provider: window.ethereum } }));
    return window.ethereum;
  }
  throw new Error("Wallet sign-in is temporarily unavailable. Please try again.");
}

window.ACashWallet = {
  connect,
  getProvider,
  getInitError: () => initError
};
window.ACashWalletReady = ready;
