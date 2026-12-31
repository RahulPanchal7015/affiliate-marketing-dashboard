
// Sample affiliate campaign data

const campaigns = [
    {
        name: "Social Media",
        clicks: 4200,
        conversions: 210,
        revenue: 84000,
        commission: 8400
    },
    {
        name: "Email Marketing",
        clicks: 2800,
        conversions: 168,
        revenue: 67200,
        commission: 6720
    },
    {
        name: "Blog Promotion",
        clicks: 1800,
        conversions: 72,
        revenue: 28800,
        commission: 2880
    },
    {
        name: "Influencer Campaign",
        clicks: 3600,
        conversions: 180,
        revenue: 72000,
        commission: 7200
    }
];

const filter = document.getElementById("campaign-filter");

let performanceChart;
let commissionChart;


// Format Indian currency

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}


// Calculate conversion rate

function conversionRate(clicks, conversions) {
    return clicks > 0
        ? ((conversions / clicks) * 100).toFixed(2)
        : "0.00";
}


// Add campaign names to dropdown

campaigns.forEach(campaign => {
    const option = document.createElement("option");

    option.value = campaign.name;
    option.textContent = campaign.name;

    filter.appendChild(option);
});


// Get filtered campaign data

function getFilteredData() {

    if (filter.value === "all") {
        return campaigns;
    }

    return campaigns.filter(campaign =>
        campaign.name === filter.value
    );
}


// Update KPI cards

function updateStats(data) {

    const clicks = data.reduce(
        (sum, item) => sum + item.clicks, 0
    );

    const conversions = data.reduce(
        (sum, item) => sum + item.conversions, 0
    );

    const commission = data.reduce(
        (sum, item) => sum + item.commission, 0
    );

    document.getElementById("total-clicks").textContent =
        clicks.toLocaleString("en-IN");

    document.getElementById("total-conversions").textContent =
        conversions.toLocaleString("en-IN");

    document.getElementById("conversion-rate").textContent =
        conversionRate(clicks, conversions) + "%";

    document.getElementById("total-commission").textContent =
        formatCurrency(commission);
}


// Update campaign report table

function updateTable(data) {

    const table = document.getElementById("campaign-table");

    table.replaceChildren();

    data.forEach(campaign => {

        const row = document.createElement("tr");

        const values = [
            campaign.name,
            campaign.clicks.toLocaleString("en-IN"),
            campaign.conversions.toLocaleString("en-IN"),
            conversionRate(
                campaign.clicks,
                campaign.conversions
            ) + "%",
            formatCurrency(campaign.revenue),
            formatCurrency(campaign.commission)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}


// Update charts

function updateCharts(data) {

    if (typeof Chart === "undefined") {
        return;
    }

    const labels = data.map(item => item.name);

    // Remove previous charts

    if (performanceChart) {
        performanceChart.destroy();
    }

    if (commissionChart) {
        commissionChart.destroy();
    }

    // Bar chart

    performanceChart = new Chart(
        document.getElementById("performance-chart"),
        {
            type: "bar",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Clicks",
                        data: data.map(item => item.clicks),
                        backgroundColor: "#3b82f6"
                    },
                    {
                        label: "Conversions",
                        data: data.map(item => item.conversions),
                        backgroundColor: "#10b981"
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );

    // Doughnut chart

    commissionChart = new Chart(
        document.getElementById("commission-chart"),
        {
            type: "doughnut",

            data: {
                labels: labels,

                datasets: [
                    {
                        data: data.map(item => item.commission),

                        backgroundColor: [
                            "#2563eb",
                            "#10b981",
                            "#f59e0b",
                            "#8b5cf6"
                        ]
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}


// Update complete dashboard

function updateDashboard() {

    const data = getFilteredData();

    updateStats(data);
    updateTable(data);
    updateCharts(data);
}


// Campaign filter event

filter.addEventListener("change", updateDashboard);


// Export report as CSV

document.getElementById("export-btn")
    .addEventListener("click", function() {

        const data = getFilteredData();

        const rows = [
            [
                "Campaign",
                "Clicks",
                "Conversions",
                "Conversion Rate (%)",
                "Revenue",
                "Commission"
            ],

            ...data.map(item => [
                item.name,
                item.clicks,
                item.conversions,
                conversionRate(
                    item.clicks,
                    item.conversions
                ),
                item.revenue,
                item.commission
            ])
        ];

        const csv = rows.map(row =>
            row.map(value =>
                '"' + String(value).replace(/"/g, '""') + '"'
            ).join(",")
        ).join("\n");

        const blob = new Blob(
            [csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "affiliate-report.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    });


// Initial dashboard rendering

updateDashboard();
