CREATE VIEW vPlayerStats AS
SELECT
    p.PlayerID,
    p.Username,
    p.PlayerLevel,
    p.TotalPlaytime,
    g.GameName
FROM
    Player p
    INNER JOIN Game g ON p.GameID = g.GameID;



CREATE VIEW vGameRevenue AS
SELECT
    g.GameID,
    g.GameName,
    f.Revenue,
    f.Expense,
    f.NetRevenue
FROM
    Game g
    INNER JOIN Financials f ON g.GameID = f.GameID;


CREATE VIEW vActiveInvoices AS
SELECT
    i.InvoiceID,
    i.InvoiceDate,
    i.Status,
    e.FirstName + ' ' + e.LastName AS EmployeeName,
    p.PartnerName
FROM
    Invoices i
    INNER JOIN Employees e ON i.EmployeeID = e.EmployeeID
    INNER JOIN Partners p ON i.PartnerID = p.PartnerID
WHERE
    i.Status = 'Pending';


CREATE VIEW vPopularItems AS
SELECT
    it.ItemID,
    it.ItemName,
    COUNT(ip.PurchaseID) AS TotalPurchases
FROM
    Item it
    INNER JOIN InGamePurchases ip ON it.ItemID = ip.ItemID
GROUP BY
    it.ItemID, it.ItemName
ORDER BY
    TotalPurchases DESC;
