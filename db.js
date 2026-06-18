/* db.js - localStorage database library for the Cost Manager project */

// db is defined with const, and then added to window to make it globally available.
const db = (function() {
  let storageKey = 'costsdb_1';

  /* Get all costs from localStorage */
  function getCosts() {
    const data = localStorage.getItem(storageKey);

    if (data === null) {
      return [];
    }

    return JSON.parse(data);
  }

  /* Save all costs to localStorage */
  function saveCosts(costs) {
    localStorage.setItem(storageKey, JSON.stringify(costs));
  }

  /* Open the costs database */
  function openCostsDB(name, version) {
    storageKey = name + '_' + version;

    return {
      addCost: addCost,
      getReport: getReport,
      getAllCosts: getAllCosts,
      getYearlyReport: getYearlyReport,
      clearCosts: clearCosts
    };
  }

  /* Add a new cost item */
  function addCost(cost) {
    const costs = getCosts();

    const today = new Date();

    const newCost = {
      id: Date.now() + costs.length,
      sum: Number(cost.sum),
      currency: cost.currency,
      category: cost.category,
      description: cost.description,
      date: {
        day: today.getDate(),
        month: today.getMonth() + 1,
        year: today.getFullYear()
      }
    };

    costs.push(newCost);
    saveCosts(costs);

    return newCost;
  }

  /* Get monthly report by year and month */
  function getReport(year, month) {
    const costs = getCosts();
    let reportCosts;

    // If year and month are provided, filter by date.
    if (typeof year === 'number' && typeof month === 'number') {
      reportCosts = costs.filter(function(cost) {
        return cost.date.year === year && cost.date.month === month;
      });
    } else {
      reportCosts = costs;
    }

    let totalSum = 0;

    costs.forEach(function(cost) {
      if (reportCosts.includes(cost)) {
        totalSum += cost.sum;
      }
    });

    return {
      year: year,
      month: month,
      costs: reportCosts,
      total: {
        currency: 'USD',
        sum: totalSum
      }
    };
  }

  /* Return all saved costs */
  function getAllCosts() {
    return getCosts();
  }

  /* Get total expenses for each month in a selected year */
  function getYearlyReport(year) {
    const costs = getCosts();

    const monthlyTotals = [
      0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0
    ];

    costs.forEach(function(cost) {
      if (cost.date.year === year) {
        const monthIndex = cost.date.month - 1;
        monthlyTotals[monthIndex] += cost.sum;
      }
    });

    return monthlyTotals;
  }

  /* Clear all costs from localStorage */
  function clearCosts() {
    localStorage.removeItem(storageKey);
  }

  return {
    openCostsDB: openCostsDB,
    addCost: addCost,
    getReport: getReport,
    getAllCosts: getAllCosts,
    getYearlyReport: getYearlyReport,
    clearCosts: clearCosts
  };
})();

// Add db to the global object as required by the project instructions.
window.db = db;