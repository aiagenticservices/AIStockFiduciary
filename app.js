(function () {
  'use strict';

  angular
    .module('stockApp', [])
    .service('StockService', StockService)
    .controller('StockController', StockController);

  // ---- SERVICE ----
  function StockService($q, $http) {
    var service = {
      getMarketData: getMarketData
    };
    return service;

    /**
     * Phase 1: returns mock data so you can copy-paste and run.
     * To go live:
     *  - Replace this with a real API call (Finnhub, Alpha Vantage, etc.)
     *  - Handle API key + CORS as needed (proxy/backend in later phase).
     */
    function getMarketData() {
      var deferred = $q.defer();

      // Example: switch to real API later
      var USE_LIVE_API = false;

      if (USE_LIVE_API) {
        // Replace with your real endpoint
        var API_URL = 'https://your-market-api.example.com/top-movers';

        $http
          .get(API_URL)
          .then(function (response) {
            deferred.resolve(response.data);
          })
          .catch(function (err) {
            console.error(err);
            deferred.reject('Failed to fetch live market data.');
          });
      } else {
        // Mock data: array of stocks with basic fields
        var mockData = [
          { symbol: 'AAPL', name: 'Apple Inc.', price: 195.32, percentChange: 3.45, volume: 74200000 },
          { symbol: 'MSFT', name: 'Microsoft Corp.', price: 410.21, percentChange: 2.12, volume: 38200000 },
          { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 720.55, percentChange: 5.87, volume: 51200000 },
          { symbol: 'TSLA', name: 'Tesla Inc.', price: 210.11, percentChange: -4.23, volume: 98200000 },
          { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 168.44, percentChange: 1.95, volume: 45200000 },
          { symbol: 'META', name: 'Meta Platforms Inc.', price: 480.77, percentChange: -2.15, volume: 31200000 },
          { symbol: 'GOOGL', name: 'Alphabet Inc. A', price: 152.66, percentChange: 0.85, volume: 28200000 },
          { symbol: 'NFLX', name: 'Netflix Inc.', price: 590.12, percentChange: 4.91, volume: 18200000 },
          { symbol: 'AMD', name: 'Advanced Micro Devices', price: 182.33, percentChange: 6.12, volume: 62200000 },
          { symbol: 'INTC', name: 'Intel Corp.', price: 42.55, percentChange: -3.01, volume: 55200000 },
          { symbol: 'SHOP', name: 'Shopify Inc.', price: 78.44, percentChange: 7.25, volume: 22200000 },
          { symbol: 'CRM', name: 'Salesforce Inc.', price: 290.11, percentChange: -1.45, volume: 11200000 },
          { symbol: 'ADBE', name: 'Adobe Inc.', price: 620.88, percentChange: 2.98, volume: 9200000 },
          { symbol: 'SQ', name: 'Block Inc.', price: 72.33, percentChange: -5.12, volume: 33200000 },
          { symbol: 'COIN', name: 'Coinbase Global Inc.', price: 182.77, percentChange: 8.45, volume: 44200000 }
        ];

        // Simulate async
        setTimeout(function () {
          deferred.resolve(mockData);
        }, 500);
      }

      return deferred.promise;
    }
  }

  // ---- CONTROLLER ----
  function StockController(StockService) {
    var vm = this;

    vm.loading = true;
    vm.error = null;
    vm.topWinners = [];
    vm.topLosers = [];
    vm.topNextWeek = [];

    activate();

    function activate() {
      StockService.getMarketData()
        .then(function (data) {
          vm.loading = false;
          processMarketData(data);
        })
        .catch(function (err) {
          vm.loading = false;
          vm.error = err || 'Unknown error while loading data.';
        });
    }

    function processMarketData(stocks) {
      if (!stocks || !stocks.length) {
        vm.error = 'No market data available.';
        return;
      }

      // Sort by percentChange descending for winners
      var sortedByChangeDesc = stocks.slice().sort(function (a, b) {
        return b.percentChange - a.percentChange;
      });

      // Sort by percentChange ascending for losers
      var sortedByChangeAsc = stocks.slice().sort(function (a, b) {
        return a.percentChange - b.percentChange;
      });

      vm.topWinners = sortedByChangeDesc.slice(0, 10);
      vm.topLosers = sortedByChangeAsc.slice(0, 10);

      // Simple heuristic for "next week" picks:
      //  - Positive % change (momentum)
      //  - Higher volume (liquidity)
      //  - Avoid extreme spikes (cap very high % change)
      var scored = stocks
        .filter(function (s) {
          return s.percentChange > 0;
        })
        .map(function (s) {
          var cappedChange = Math.min(s.percentChange, 10); // cap at 10% for scoring
          var volumeFactor = Math.log10(s.volume || 1); // dampen volume impact
          var score = cappedChange * 0.7 + volumeFactor * 0.3;

          var reason =
            'Positive momentum (' +
            s.percentChange.toFixed(2) +
            '%) with strong volume (' +
            s.volume.toLocaleString() +
            ').';

          return {
            symbol: s.symbol,
            name: s.name,
            price: s.price,
            percentChange: s.percentChange,
            volume: s.volume,
            score: score,
            reason: reason
          };
        })
        .sort(function (a, b) {
          return b.score - a.score;
        });

      vm.topNextWeek = scored.slice(0, 3);
    }
  }
})();
