# Installation and Deployment Guide – PHP & MySQL (XAMPP/WAMP/MAMP)

This directory contains the full, production-ready PHP source code for the **Enterprise-Grade Online Examination System**. Below are the steps to deploy and run this application on your local machine using **XAMPP**.

---

## Prerequisites
1. **XAMPP** (supporting PHP 8.0 or higher) installed on your machine.
2. Web Browser (Chrome, Firefox, Safari, or Edge).

---

## Step 1: Copy Source Code to XAMPP Server Directory
1. Locate your XAMPP installation directory (normally `C:\xampp` on Windows, or `/Applications/XAMPP` on macOS).
2. Open the `htdocs` folder within it.
3. Extract or copy the contents of this `online_exam_system` folder directly into a new subdirectory inside `htdocs` named `online_exam`.
   - Your final path should be `C:\xampp\htdocs\online_exam\config\database.php`, etc.

---

## Step 2: Boot Apache and MySQL Services
1. Open the **XAMPP Control Panel**.
2. Click the **Start** buttons next to **Apache** and **MySQL** to turn on the web and database servers.
3. Ensure both indicators turn green, signalling successful active ports.

---

## Step 3: Setup the database (MySQL Schema Import)
1. Open your web browser and navigate to: [http://localhost/phpmyadmin](http://localhost/phpmyadmin).
2. Click **New** in the left-hand sidebar to define a new database.
3. Enter `online_exam_db` as the Database Name and click **Create**.
4. Once created, click on `online_exam_db` in the sidebar and choose the **Import** tab in the top navigation-menu.
5. Click **Choose File** and select the SQL file from your directory:
   `/online_exam_system/database/online_exam.sql`
6. Click the **Import** or **Go** button at the bottom of the page to parse and execute all SQL queries.

---

## Step 4: Validate Database Connection Configuration
Open the file `/config/database.php` in a text editor. Ensure code definitions match your active database credentials:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root'); // XAMPP Default User
define('DB_PASS', '');     // XAMPP Default Password (normally blank)
define('DB_NAME', 'online_exam_db');
```

---

## Step 5: Start testing in web browsers
Open your browser and navigate to:
[http://localhost/online_exam](http://localhost/online_exam)

### Seed Accounts / Security Credentials
You can log in and use the portal immediately with the pre-seeded credentials:

**Admin Credentials:**
- **Email:** `admin@exam.com`
- **Password:** `admin123`

**Student Credentials (add more through the admin panel):**
- **Email:** `student@exam.com`
- **Password:** `student123`

---

## Key Security Engineering Implemented:
* **Session Guard Middleware:** Auto-redirection for unathenticated routes avoiding endpoint leaks.
* **SQL Injection Shielding:** Native PDO parameters and manual query casting.
* **Responsive Styling:** Constructed entirely using modern Bootstrap 5 utility layout metrics.
* **Form CSRF Filters:** Guarded form elements preventing Cross-Site Request Forgeries.
