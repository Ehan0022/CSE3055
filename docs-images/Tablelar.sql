-- Company Database
CREATE DATABASE CompanyDatabase;

-- Company Tables
USE CompanyDatabase;

CREATE TABLE Departments (
    DepartmentID INT PRIMARY KEY,        -- No longer using Identity
    DepartmentName VARCHAR(255) UNIQUE, -- Using Unique constraint
    ManagerID INT NULL
);


CREATE TABLE Employees (
    EmployeeID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    DepartmentID INT FOREIGN KEY REFERENCES Departments(DepartmentID),
    FirstName VARCHAR(255) NOT NULL,
    LastName VARCHAR(255) NOT NULL,
    Email VARCHAR(255) UNIQUE,                -- Using Unique constraint
    HireDate DATE NOT NULL,
    CHECK (DATEDIFF(YEAR, HireDate, GETDATE()) >= 0) -- Using Check Constraint
);

CREATE TABLE Partners (
    PartnerID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    PartnerName VARCHAR(255) NOT NULL,
    ContactEmail VARCHAR(255) UNIQUE,        -- Using Unique constraint
    ContactPhone VARCHAR(20),
    Address TEXT
);

CREATE TABLE Invoices (
    InvoiceID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    EmployeeID INT FOREIGN KEY REFERENCES Employees(EmployeeID),
    PartnerID INT NOT NULL FOREIGN KEY REFERENCES Partners(PartnerID),
    InvoiceDate DATE DEFAULT GETDATE(),      -- Using Default value
    Description VARCHAR(250),               -- New Description column
    Status VARCHAR(50) DEFAULT 'Pending'    -- Using Default value
);


CREATE TABLE Game (
    GameID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    GameName VARCHAR(255) UNIQUE,         -- Using Unique constraint
    ReleaseDate DATE,
    Genre VARCHAR(255),
    Platform VARCHAR(255)
);

CREATE TABLE Player (
    PlayerID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    GameID INT FOREIGN KEY REFERENCES Game(GameID),
    Username VARCHAR(255) UNIQUE,          -- Using Unique constraint
    Email VARCHAR(255) UNIQUE,             -- Using Unique constraint
    PasswordHash VARCHAR(255),
    JoinDate DATE DEFAULT GETDATE(),       -- Using Default value
    LastLoginDate DATE,
    PlayerLevel INT CHECK (PlayerLevel >= 1), -- Using Check Constraint
    TotalPlaytime FLOAT DEFAULT 0.0         -- Using Default value
);

CREATE TABLE Item (
    ItemID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    GameID INT FOREIGN KEY REFERENCES Game(GameID),
    ItemName VARCHAR(255),
    Category VARCHAR(255),
    Price FLOAT CHECK (Price >= 0),        -- Using Check Constraint
    Rarity VARCHAR(255),
    Attributes INT
);

CREATE TABLE GameMode (
    ModeID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    GameID INT FOREIGN KEY REFERENCES Game(GameID),
    ModeName VARCHAR(255),
    Description TEXT
);

CREATE TABLE Financials (
    FinancialID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    GameID INT FOREIGN KEY REFERENCES Game(GameID), -- Game ID reference
    Revenue FLOAT DEFAULT 0 CHECK (Revenue >= 0), -- Default value of 0
    Expense FLOAT CHECK (Expense >= 0), -- Expense field
    Date DATE DEFAULT GETDATE(), -- Default current date
    NetRevenue AS (Revenue - Expense) PERSISTED -- Net Revenue calculation
);


CREATE TABLE InGamePurchases (
    PurchaseID INT IDENTITY(1,1) PRIMARY KEY, -- Using Identity
    GameID INT FOREIGN KEY REFERENCES Game(GameID),
    ItemID INT FOREIGN KEY REFERENCES Item(ItemID),
    PlayerID INT FOREIGN KEY REFERENCES Player(PlayerID),
    PurchaseDate DATE DEFAULT GETDATE(),      -- Using Default value
    Amount FLOAT CHECK (Amount >= 0)          -- Using Check Constraint
);