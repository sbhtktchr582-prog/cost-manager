/* app.js - user interface logic for the Cost Manager project */

// Open the database from db.js.
const costsDatabase = db.openCostsDB("costsdb", 1);

/* Format the date object into a readable string */
function formatDate(dateObject) {
  return dateObject.day + "/" + dateObject.month + "/" + dateObject.year;
}

/* Display all expenses in the table */
function renderExpensesTable() {
  const expenses = costsDatabase.getAllCosts();
  const tableBody = document.getElementById("expenses-table-body");

  tableBody.innerHTML = "";

  expenses.forEach(function(expense, index) {
    const row = document.createElement("tr");

    row.innerHTML =
      "<td>" + (index + 1) + "</td>" +
      "<td>" + expense.description + "</td>" +
      "<td>" + expense.category + "</td>" +
      "<td>$" + expense.sum.toFixed(2) + "</td>" +
      "<td>" + expense.currency + "</td>" +
      "<td>" + formatDate(expense.date) + "</td>";

    tableBody.appendChild(row);
  });
}

/* Calculate totals by category for the pie chart */
function getTotalsByCategory(costs) {
  const totalsByCategory = {};

  costs.forEach(function(cost) {
    if (totalsByCategory[cost.category] === undefined) {
      totalsByCategory[cost.category] = 0;
    }

    totalsByCategory[cost.category] += cost.sum;
  });

  return totalsByCategory;
}

/* Draw pie chart by categories */
function drawPieChart(totalsByCategory) {
  const canvas = document.getElementById("pie-chart");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const categories = Object.keys(totalsByCategory);

  let total = 0;

  categories.forEach(function(category) {
    total += totalsByCategory[category];
  });

  if (total === 0) {
    ctx.font = "20px Arial";
    ctx.fillStyle = "black";
    ctx.fillText("No data to display", 250, 210);
    return;
  }

  const colors = [
    "#4BC0C0",
    "#9966FF",
    "#FF9F40",
    "#FF6384",
    "#36A2EB",
    "#FFCE56",
    "#8BC34A",
    "#E91E63"
  ];

  let startAngle = 0;
  const centerX = 500;
  const centerY = 230;
  const radius = 130;

  categories.forEach(function(category, index) {
    const value = totalsByCategory[category];
    const sliceAngle = (value / total) * 2 * Math.PI;
    const endAngle = startAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();

    ctx.fillStyle = colors[index % colors.length];
    ctx.fill();

    startAngle = endAngle;
  });

  // Pie chart legend
  let legendY = 25;

  categories.forEach(function(category, index) {
    ctx.fillStyle = colors[index % colors.length];
    ctx.fillRect(20, legendY, 15, 15);

    ctx.fillStyle = "black";
    ctx.font = "14px Arial";
    ctx.textAlign = "left";
    ctx.fillText(category + " - $" + totalsByCategory[category].toFixed(2), 45, legendY + 13);

    legendY += 28;
  });
}

/* Draw bar chart by months */
function drawBarChart(monthlyTotals) {
  const canvas = document.getElementById("bar-chart");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec"
  ];

  let maxValue = 0;

  monthlyTotals.forEach(function(total) {
    if (total > maxValue) {
      maxValue = total;
    }
  });

  if (maxValue === 0) {
    ctx.font = "20px Arial";
    ctx.fillStyle = "black";
    ctx.fillText("No data to display", 250, 200);
    return;
  }

  const chartHeight = 250;
  const barWidth = 35;
  const gap = 16;
  const startX = 55;
  const baseY = 320;

  monthlyTotals.forEach(function(total, index) {
    const barHeight = (total / maxValue) * chartHeight;
    const x = startX + index * (barWidth + gap);
    const y = baseY - barHeight;

    ctx.fillStyle = "#36A2EB";
    ctx.fillRect(x, y, barWidth, barHeight);

    ctx.fillStyle = "black";
    ctx.font = "12px Arial";
    ctx.fillText(monthNames[index], x + 5, baseY + 20);

    if (total > 0) {
      ctx.fillText("$" + total.toFixed(0), x, y - 5);
    }
  });

  // X axis line
  ctx.beginPath();
  ctx.moveTo(40, baseY);
  ctx.lineTo(670, baseY);
  ctx.stroke();
}

/* Handle the expense form submit */
function handleExpenseForm() {
  const form = document.getElementById("expense-form");

  form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = document.getElementById("description").value;
    const category = document.getElementById("category").value;
    const sum = document.getElementById("sum").value;

    costsDatabase.addCost({
      sum: Number(sum),
      currency: "USD",
      category: category,
      description: description
    });

    form.reset();

    renderExpensesTable();
    showMonthlyReport();
    showYearlyReport();
  });
}

/* Handle clear all expenses button */
function handleClearExpensesButton() {
  const clearButton = document.getElementById("clear-expenses-button");

  clearButton.addEventListener("click", function() {
    const answer = confirm("Are you sure you want to delete all expenses?");

    if (answer === true) {
      costsDatabase.clearCosts();

      renderExpensesTable();
      showMonthlyReport();
      showYearlyReport();
    }
  });
}

/* Show monthly report and pie chart */
function showMonthlyReport() {
  const month = Number(document.getElementById("report-month").value);
  const year = Number(document.getElementById("report-year").value);

  const report = costsDatabase.getReport(year, month);
  const totalsByCategory = getTotalsByCategory(report.costs);

  document.getElementById("monthly-total").textContent = "$" + report.total.sum.toFixed(2);

  drawPieChart(totalsByCategory);
}

/* Show yearly report and bar chart */
function showYearlyReport() {
  const year = Number(document.getElementById("yearly-report-year").value);
  const monthlyTotals = costsDatabase.getYearlyReport(year);

  const yearlySummary = document.getElementById("yearly-summary");
  yearlySummary.innerHTML = "";

  const monthNames = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
  ];

  monthlyTotals.forEach(function(total, index) {
    const item = document.createElement("li");
    item.textContent = monthNames[index] + ": $" + total.toFixed(2);
    yearlySummary.appendChild(item);
  });

  drawBarChart(monthlyTotals);
}

/* Set current month and year as default values */
function setDefaultDates() {
  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  document.getElementById("report-month").value = currentMonth;
  document.getElementById("report-year").value = currentYear;
  document.getElementById("yearly-report-year").value = currentYear;
}

/* Start the application */
function initApp() {
  setDefaultDates();

  handleExpenseForm();
  handleClearExpensesButton();

  renderExpensesTable();
  showMonthlyReport();
  showYearlyReport();

  document.getElementById("show-monthly-report").addEventListener("click", function() {
    showMonthlyReport();
  });

  document.getElementById("show-yearly-report").addEventListener("click", function() {
    showYearlyReport();
  });
}

initApp();