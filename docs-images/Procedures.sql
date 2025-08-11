-- Create a new game in the database
CREATE PROCEDURE CreateGame
    @GameName VARCHAR(255),
    @ReleaseDate DATE,
    @Genre VARCHAR(255),
    @Platform VARCHAR(255)
AS
BEGIN
    INSERT INTO Game (GameName, ReleaseDate, Genre, Platform)
    VALUES (@GameName, @ReleaseDate, @Genre, @Platform);
END;

-- Get all games with player count and financial metrics
CREATE PROCEDURE GetAllGames
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        g.*,
        COUNT(DISTINCT p.PlayerID) as PlayerCount,
        SUM(f.Revenue) as TotalRevenue,
        SUM(f.Expense) as TotalExpense,
        SUM(f.Revenue - f.Expense) as NetRevenue
    FROM Game g
    LEFT JOIN Player p ON g.GameID = p.GameID
    LEFT JOIN Financials f ON g.GameID = f.GameID
    GROUP BY g.GameID, g.GameName, g.ReleaseDate, g.Genre, g.Platform
    ORDER BY g.ReleaseDate DESC;
END;

-- Get a specific game by ID with metrics
CREATE PROCEDURE GetGameById
    @GameID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        g.*,
        COUNT(DISTINCT p.PlayerID) as PlayerCount,
        SUM(f.Revenue) as TotalRevenue,
        SUM(f.Expense) as TotalExpense,
        SUM(f.Revenue - f.Expense) as NetRevenue
    FROM Game g
    LEFT JOIN Player p ON g.GameID = p.GameID
    LEFT JOIN Financials f ON g.GameID = f.GameID
    WHERE g.GameID = @GameID
    GROUP BY g.GameID, g.GameName, g.ReleaseDate, g.Genre, g.Platform;
END;

-- Update the status of an invoice
CREATE PROCEDURE UpdateInvoiceStatus
    @InvoiceID INT,
    @NewStatus VARCHAR(50)
AS
BEGIN
    UPDATE Invoices
    SET Status = @NewStatus
    WHERE InvoiceID = @InvoiceID;
END;

-- Update a player's level
CREATE PROCEDURE UpdatePlayerLevel
    @PlayerID INT,
    @NewLevel INT
AS
BEGIN
    UPDATE Player
    SET PlayerLevel = @NewLevel
    WHERE PlayerID = @PlayerID;
END;

-- Get all in-game purchases with related information
CREATE PROCEDURE GetAllInGamePurchases
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        ip.*,
        g.GameName,
        i.ItemName,
        p.Username as PlayerName
    FROM InGamePurchases ip
    LEFT JOIN Game g ON ip.GameID = g.GameID
    LEFT JOIN Item i ON ip.ItemID = i.ItemID
    LEFT JOIN Player p ON ip.PlayerID = p.PlayerID
    ORDER BY ip.PurchaseDate DESC;
END;

-- Update invoice details
CREATE PROCEDURE UpdateInvoice
    @InvoiceID INT,
    @EmployeeID INT,
    @PartnerID INT,
    @InvoiceDate DATE,
    @Description NVARCHAR(500),
    @Status VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Invoices
    SET EmployeeID = @EmployeeID,
        PartnerID = @PartnerID,
        InvoiceDate = @InvoiceDate,
        Description = @Description,
        Status = @Status
    WHERE InvoiceID = @InvoiceID;
END;
GO

-- Create a new invoice
CREATE PROCEDURE CreateInvoice
    @EmployeeID INT,
    @PartnerID INT,
    @InvoiceDate DATE,
    @Description NVARCHAR(500),
    @Status VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Invoices (
        EmployeeID, PartnerID, InvoiceDate,
        Description, Status
    )
    VALUES (
        @EmployeeID, @PartnerID, @InvoiceDate,
        @Description, @Status
    );

    SELECT CAST(SCOPE_IDENTITY() AS INT) AS InvoiceID;
END;

-- Get all invoices with employee and partner details
CREATE PROCEDURE GetAllInvoices
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        i.InvoiceID,
        i.EmployeeID,
        i.PartnerID,
        i.InvoiceDate,
        i.Description,
        i.Status,
        CONCAT(e.FirstName, ' ', e.LastName) as EmployeeName,
        p.PartnerName
    FROM Invoices i
    LEFT JOIN Employees e ON i.EmployeeID = e.EmployeeID
    LEFT JOIN Partners p ON i.PartnerID = p.PartnerID
    ORDER BY i.InvoiceDate DESC;
END;

-- Delete purchases older than specified date
CREATE PROCEDURE DeleteOldPurchases
    @DateLimit DATE
AS
BEGIN
    DELETE FROM InGamePurchases
    WHERE PurchaseDate < @DateLimit;
END;

-- Add a new player to the game
CREATE PROCEDURE AddNewPlayer
    @Username VARCHAR(255),
    @Email VARCHAR(255),
    @PasswordHash VARCHAR(255),
    @GameID INT
AS
BEGIN
    INSERT INTO Player (Username, Email, PasswordHash, GameID)
    VALUES (@Username, @Email, @PasswordHash, @GameID);
END;

-- Update player's total playtime
CREATE PROCEDURE UpdatePlayerPlaytime
    @PlayerID INT,
    @AdditionalTime FLOAT
AS
BEGIN
    UPDATE Player
    SET TotalPlaytime = TotalPlaytime + @AdditionalTime
    WHERE PlayerID = @PlayerID;
END;

-- Update employee information
CREATE PROCEDURE UpdateEmployee
    @EmployeeID INT,
    @DepartmentID INT,
    @FirstName VARCHAR(50),
    @LastName VARCHAR(50),
    @Email VARCHAR(100),
    @HireDate DATE
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Employees
    SET DepartmentID = @DepartmentID,
        FirstName = @FirstName,
        LastName = @LastName,
        Email = @Email,
        HireDate = @HireDate
    WHERE EmployeeID = @EmployeeID;
END;

-- Update employee information (duplicate removed)
CREATE PROCEDURE UpdateEmployee
    @EmployeeID INT,
    @DepartmentID INT,
    @FirstName VARCHAR(255),
    @LastName VARCHAR(255),
    @Email VARCHAR(255),
    @HireDate DATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE Employees
    SET DepartmentID = @DepartmentID,
        FirstName = @FirstName,
        LastName = @LastName,
        Email = @Email,
        HireDate = @HireDate
    WHERE EmployeeID = @EmployeeID;
END;
GO

-- Create a new employee
CREATE PROCEDURE CreateEmployee
    @DepartmentID INT,
    @FirstName VARCHAR(255),
    @LastName VARCHAR(255),
    @Email VARCHAR(255),
    @HireDate DATE
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Employees (
        DepartmentID, FirstName, LastName,
        Email, HireDate
    )
    VALUES (
        @DepartmentID, @FirstName, @LastName,
        @Email, @HireDate
    );
    SELECT CAST(SCOPE_IDENTITY() AS INT) AS EmployeeID;
END;

-- Get employee details by ID
CREATE PROCEDURE GetEmployeeById
    @EmployeeID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        e.*,
        d.DepartmentName
    FROM Employees e
    LEFT JOIN Departments d ON e.DepartmentID = d.DepartmentID
    WHERE e.EmployeeID = @EmployeeID;
END;