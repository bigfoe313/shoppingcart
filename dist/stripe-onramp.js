(() => {
  // node_modules/@stripe/stripe-js/dist/index.mjs
  function _typeof(obj) {
    "@babel/helpers - typeof";
    if (typeof Symbol === "function" && typeof Symbol.iterator === "symbol") {
      _typeof = function(obj2) {
        return typeof obj2;
      };
    } else {
      _typeof = function(obj2) {
        return obj2 && typeof Symbol === "function" && obj2.constructor === Symbol && obj2 !== Symbol.prototype ? "symbol" : typeof obj2;
      };
    }
    return _typeof(obj);
  }
  var RELEASE_TRAIN = "endive";
  var runtimeVersionToUrlVersion = function runtimeVersionToUrlVersion2(version) {
    return version === 3 ? "v3" : version;
  };
  var ORIGIN = "https://js.stripe.com";
  var STRIPE_JS_URL = "".concat(ORIGIN, "/").concat(RELEASE_TRAIN, "/stripe.js");
  var V3_URL_REGEX = /^https:\/\/js\.stripe\.com\/v3\/?(\?.*)?$/;
  var STRIPE_JS_URL_REGEX = /^https:\/\/js\.stripe\.com\/(v3|[a-z]+)\/stripe\.js(\?.*)?$/;
  var EXISTING_SCRIPT_MESSAGE = "loadStripe.setLoadParameters was called but an existing Stripe.js script already exists in the document; existing script parameters will be used";
  var isStripeJSURL = function isStripeJSURL2(url) {
    return V3_URL_REGEX.test(url) || STRIPE_JS_URL_REGEX.test(url);
  };
  var findScript = function findScript2() {
    var scripts = document.querySelectorAll('script[src^="'.concat(ORIGIN, '"]'));
    for (var i = 0; i < scripts.length; i++) {
      var script = scripts[i];
      if (!isStripeJSURL(script.src)) {
        continue;
      }
      return script;
    }
    return null;
  };
  var injectScript = function injectScript2(params) {
    var queryString = params && !params.advancedFraudSignals ? "?advancedFraudSignals=false" : "";
    var script = document.createElement("script");
    script.src = "".concat(STRIPE_JS_URL).concat(queryString);
    var headOrBody = document.head || document.body;
    if (!headOrBody) {
      throw new Error("Expected document.body not to be null. Stripe.js requires a <body> element.");
    }
    headOrBody.appendChild(script);
    return script;
  };
  var registerWrapper = function registerWrapper2(stripe, startTime) {
    if (!stripe || !stripe._registerWrapper) {
      return;
    }
    stripe._registerWrapper({
      name: "stripe-js",
      version: "10.5.1",
      startTime
    });
  };
  var stripePromise$1 = null;
  var onErrorListener = null;
  var onLoadListener = null;
  var onError = function onError2(reject) {
    return function(cause) {
      reject(new Error("Failed to load Stripe.js", {
        cause
      }));
    };
  };
  var onLoad = function onLoad2(resolve, reject) {
    return function() {
      if (window.Stripe) {
        resolve(window.Stripe);
      } else {
        reject(new Error("Stripe.js not available"));
      }
    };
  };
  var loadScript = function loadScript2(params) {
    if (stripePromise$1 !== null) {
      return stripePromise$1;
    }
    var load = function load2() {
      return new Promise(function(resolve, reject) {
        if (typeof window === "undefined" || typeof document === "undefined") {
          resolve(null);
          return;
        }
        if (window.Stripe && params) {
          console.warn(EXISTING_SCRIPT_MESSAGE);
        }
        if (window.Stripe) {
          resolve(window.Stripe);
          return;
        }
        try {
          var script = findScript();
          if (script && params) {
            console.warn(EXISTING_SCRIPT_MESSAGE);
          } else if (!script) {
            script = injectScript(params);
          } else if (script && onLoadListener !== null && onErrorListener !== null) {
            var _script$parentNode;
            script.removeEventListener("load", onLoadListener);
            script.removeEventListener("error", onErrorListener);
            (_script$parentNode = script.parentNode) === null || _script$parentNode === void 0 ? void 0 : _script$parentNode.removeChild(script);
            script = injectScript(params);
          }
          onLoadListener = onLoad(resolve, reject);
          onErrorListener = onError(reject);
          script.addEventListener("load", onLoadListener);
          script.addEventListener("error", onErrorListener);
        } catch (error) {
          reject(error);
          return;
        }
      });
    };
    stripePromise$1 = load()["catch"](function() {
      return load();
    })["catch"](function(error) {
      stripePromise$1 = null;
      return Promise.reject(error);
    });
    return stripePromise$1;
  };
  var initStripe = function initStripe2(maybeStripe, args, startTime) {
    if (maybeStripe === null) {
      return null;
    }
    var pk = args[0];
    if (typeof pk !== "string") {
      throw new Error("Expected publishable key to be of type string, got type ".concat(_typeof(pk), " instead."));
    }
    var isTestKey = pk.match(/^pk_test/);
    var version = runtimeVersionToUrlVersion(maybeStripe.version);
    var expectedVersion = RELEASE_TRAIN;
    if (isTestKey && version !== expectedVersion) {
      console.warn("Stripe.js@".concat(version, " was loaded on the page, but @stripe/stripe-js@").concat("10.5.1", " expected Stripe.js@").concat(expectedVersion, ". This may result in unexpected behavior. For more information, see https://docs.stripe.com/sdks/stripejs-versioning"));
    }
    var stripe = maybeStripe.apply(void 0, args);
    registerWrapper(stripe, startTime);
    return stripe;
  };
  var stripePromise;
  var loadCalled = false;
  var getStripePromise = function getStripePromise2() {
    if (stripePromise) {
      return stripePromise;
    }
    stripePromise = loadScript(null)["catch"](function(error) {
      stripePromise = null;
      return Promise.reject(error);
    });
    return stripePromise;
  };
  Promise.resolve().then(function() {
    return getStripePromise();
  })["catch"](function(error) {
    if (!loadCalled) {
      console.warn(error);
    }
  });
  var loadStripe = function loadStripe2() {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    loadCalled = true;
    var startTime = Date.now();
    return getStripePromise().then(function(maybeStripe) {
      return initStripe(maybeStripe, args, startTime);
    });
  };

  // node_modules/@stripe/crypto/dist/stripe.esm.js
  function _iterableToArrayLimit(arr, i) {
    var _i = arr == null ? null : typeof Symbol != "undefined" && arr[Symbol.iterator] || arr["@@iterator"];
    if (_i != null) {
      var _s, _e, _x, _r, _arr = [], _n = true, _d = false;
      try {
        if (_x = (_i = _i.call(arr)).next, i === 0) {
          if (Object(_i) !== _i)
            return;
          _n = false;
        } else
          for (; !(_n = (_s = _x.call(_i)).done) && (_arr.push(_s.value), _arr.length !== i); _n = true)
            ;
      } catch (err) {
        _d = true, _e = err;
      } finally {
        try {
          if (!_n && _i.return != null && (_r = _i.return(), Object(_r) !== _r))
            return;
        } finally {
          if (_d)
            throw _e;
        }
      }
      return _arr;
    }
  }
  function _slicedToArray(arr, i) {
    return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest();
  }
  function _arrayWithHoles(arr) {
    if (Array.isArray(arr))
      return arr;
  }
  function _unsupportedIterableToArray(o, minLen) {
    if (!o)
      return;
    if (typeof o === "string")
      return _arrayLikeToArray(o, minLen);
    var n = Object.prototype.toString.call(o).slice(8, -1);
    if (n === "Object" && o.constructor)
      n = o.constructor.name;
    if (n === "Map" || n === "Set")
      return Array.from(o);
    if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n))
      return _arrayLikeToArray(o, minLen);
  }
  function _arrayLikeToArray(arr, len) {
    if (len == null || len > arr.length)
      len = arr.length;
    for (var i = 0, arr2 = new Array(len); i < len; i++)
      arr2[i] = arr[i];
    return arr2;
  }
  function _nonIterableRest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }
  var ONRAMP_URL = "https://crypto-js.stripe.com/crypto-onramp-outer.js";
  var findScript3 = function findScript4() {
    var scripts = document.querySelectorAll('script[src^="'.concat(ONRAMP_URL, '"]'));
    for (var i = 0; i < scripts.length; i++) {
      var script = scripts[i];
      if (ONRAMP_URL !== script.src) {
        continue;
      }
      return script;
    }
    return null;
  };
  var injectScript3 = function injectScript4() {
    var script = document.createElement("script");
    script.src = ONRAMP_URL;
    var headOrBody = document.head || document.body;
    if (!headOrBody) {
      throw new Error("Expected document.body not to be null. Stripe Crypto requires a <body> element.");
    }
    headOrBody.appendChild(script);
    return script;
  };
  var registerWrapper3 = function registerWrapper4(stripe, startTime) {
    if (!stripe || !stripe._registerWrapper) {
      return;
    }
    stripe._registerWrapper({
      name: "crypto-js",
      version: "1.1.3",
      startTime
    });
  };
  var stripePromise2 = null;
  var loadScript3 = function loadScript4() {
    if (stripePromise2 !== null) {
      return stripePromise2;
    }
    stripePromise2 = new Promise(function(resolve, reject) {
      if (typeof window === "undefined") {
        resolve(null);
        return;
      }
      if (window.StripeOnramp) {
        resolve(window.StripeOnramp);
        return;
      }
      try {
        var script = findScript3();
        if (!script) {
          script = injectScript3();
        }
        script.addEventListener("load", function() {
          if (window.StripeOnramp) {
            resolve(window.StripeOnramp);
          } else {
            reject(new Error("StripeOnramp not available"));
          }
        });
        script.addEventListener("error", function() {
          reject(new Error("Failed to load StripeOnramp"));
        });
      } catch (error) {
        reject(error);
        return;
      }
    });
    return stripePromise2;
  };
  var initStripeOnramp = function initStripeOnramp2(maybeStripeOnramp, args, startTime) {
    if (maybeStripeOnramp === null) {
      return null;
    }
    var stripeOnramp = maybeStripeOnramp.apply(void 0, args);
    registerWrapper3(stripeOnramp, startTime);
    return stripeOnramp;
  };
  var stripeOnrampPromise = Promise.resolve().then(function() {
    return loadScript3();
  });
  var loadCalled2 = false;
  stripeOnrampPromise["catch"](function(err) {
    if (!loadCalled2) {
      console.warn(err);
    }
  });
  var loadStripeOnramp = function loadStripeOnramp2() {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    loadCalled2 = true;
    var startTime = Date.now();
    return Promise.all([loadStripe.apply(void 0, args), stripeOnrampPromise]).then(function(_ref) {
      var _ref2 = _slicedToArray(_ref, 2), maybeStripeOnramp = _ref2[1];
      return initStripeOnramp(maybeStripeOnramp, args, startTime);
    });
  };

  // stripe-onramp-entry.js
  window.loadStripeOnramp = loadStripeOnramp;
})();
