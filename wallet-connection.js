// A-Cash wallet connection layer.
// Uses locally bundled MetaMask Embedded Wallets Web SDK v11.
// Sapphire Mainnet; existing Web3.js USDC checkout remains unchanged.

let Web3Auth = null;
let WEB3AUTH_NETWORK = null;
let AUTH_CONNECTION = null;
let WALLET_CONNECTORS = null;

const CLIENT_ID = "BBz0IJyAaEtpuvtTvctpw6RsxgfyqxjIaDT0_559FAWxwjDvOxLRMT8ryjFknT35egewIFIqTPeOiKKewaOhEsk";

let web3auth = null;
let initError = null;

async function initialize() {
  try {
    const sdk = window.ACashWeb3Auth;

    if (!sdk) {
      throw new Error("Local Web3Auth SDK bundle did not load.");
    }

    ({ Web3Auth, WEB3AUTH_NETWORK, AUTH_CONNECTION, WALLET_CONNECTORS } = sdk);

    web3auth = new Web3Auth({
      clientId: CLIENT_ID,
      web3AuthNetwork: WEB3AUTH_NETWORK.SAPPHIRE_MAINNET,
    });

    web3auth.on("ready", () => {
      console.log("A-Cash Web3Auth READY event received.");
    });

    web3auth.on("errored", (error) => {
      console.error("A-Cash Web3Auth ERRORED event:", error);
    });

    web3auth.on("not_ready", () => {
      console.warn("A-Cash Web3Auth NOT_READY event received.");
    });

    await web3auth.init();

    console.log("A-Cash Embedded Wallet SDK init() completed.");
    console.log("Web3Auth status after init:", web3auth.status);
    console.log("AUTH connector:", web3auth.getConnector(WALLET_CONNECTORS.AUTH));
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

  // Prefer the embedded AUTH connector's provider, including restored sessions.
  const authConnector = web3auth?.getConnector(WALLET_CONNECTORS.AUTH);
  const embeddedProvider = authConnector?.provider;

  if (embeddedProvider && typeof embeddedProvider.request === "function") {
    try {
      const accounts = await embeddedProvider.request({ method: "eth_accounts" });
      if (accounts?.length) return embeddedProvider;
    } catch (error) {
      console.warn("Could not read accounts from restored embedded wallet:", error);
    }
  }

  // Fall back to Web3Auth's active connection.
  const activeProvider = web3auth?.connection?.ethereumProvider;
  if (activeProvider && typeof activeProvider.request === "function") {
    try {
      const accounts = await activeProvider.request({ method: "eth_accounts" });
      if (accounts?.length) return activeProvider;
    } catch (_) {}
  }

  // Preserve support for an already-connected external wallet.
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

  if (mode === "email") {
    if (!web3auth) {
      throw new Error("Email wallet sign-in is unavailable because the embedded wallet SDK failed to initialize.");
    }

    const authConnector = web3auth.getConnector(WALLET_CONNECTORS.AUTH);
    const existingProvider = authConnector?.provider;

    if (existingProvider && typeof existingProvider.request === "function") {
      try {
        const accounts = await existingProvider.request({ method: "eth_accounts" });
        if (accounts?.length) {
          window.dispatchEvent(new CustomEvent("acashwallet:connected", {
            detail: { provider: existingProvider }
          }));
          return existingProvider;
        }
      } catch (error) {
        console.warn("Could not check existing email wallet session:", error);
      }
    }

    const connection = await web3auth.connectTo(WALLET_CONNECTORS.AUTH, {
      authConnection: AUTH_CONNECTION.EMAIL_PASSWORDLESS,
      extraLoginOptions: { login_hint: email }
    });

    if (!connection) throw new Error("Email sign-in was cancelled.");

    const provider = connection.ethereumProvider ?? web3auth.connection?.ethereumProvider;
    if (!provider) throw new Error("Email sign-in did not provide an EVM wallet.");

    window.dispatchEvent(new CustomEvent("acashwallet:connected", {
      detail: { provider }
    }));
    return provider;
  }

  if (mode === "external" && window.ethereum) {
    await window.ethereum.request({ method: "eth_requestAccounts" });
    window.dispatchEvent(new CustomEvent("acashwallet:connected", {
      detail: { provider: window.ethereum }
    }));
    return window.ethereum;
  }

  if (mode === "external" && web3auth) {
    const connection = await web3auth.connect();
    if (!connection) throw new Error("Wallet connection was cancelled.");

    const provider = web3auth.connection?.ethereumProvider;
    if (!provider) throw new Error("The selected wallet did not provide an EVM account.");

    window.dispatchEvent(new CustomEvent("acashwallet:connected", {
      detail: { provider }
    }));
    return provider;
  }

  throw new Error("Wallet sign-in is temporarily unavailable. Please try again.");
}
window.ACashWallet = {
  connect,
  getProvider,
  getInitError: () => initError
};

window.ACashWalletReady = ready;
