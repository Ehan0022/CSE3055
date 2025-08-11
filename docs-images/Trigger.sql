CREATE TRIGGER UpdateRevenue
ON InGamePurchases
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    -- Calculate the effect of newly added records and update Revenue
    UPDATE Financials
    SET Revenue = (
        SELECT SUM(ip.Amount)
        FROM InGamePurchases ip
        WHERE ip.GameID = Financials.GameID
    )
    WHERE GameID IN (
        SELECT DISTINCT GameID FROM Inserted
        UNION
        SELECT DISTINCT GameID FROM Deleted
    );
END;