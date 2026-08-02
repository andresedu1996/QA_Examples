const RegisterPage = require("../pages/web/RegisterPage");
const LoginPage = require("../pages/web/LoginPage");

/**
 * Provision a timestamped web account and leave the supplied browser logged in.
 * Use this helper for tests that need isolated authenticated state; callers own
 * the driver lifecycle and receive the generated credentials for diagnostics.
 */
async function createTestUser(driver) {


    // Timestamp-based identities avoid collisions across repeated local runs.
    const username = `testUser_${Date.now()}`;

    const email = `${username}@example.com`;

    const password = "password123";



    console.log("Creating user:", username);



    // ==========================
    // Register
    // ==========================

    const registerPage =
        new RegisterPage(driver);



    await registerPage.open();



    await registerPage.register(
        username,
        email,
        password
    );


    // Allow asynchronous registration/navigation to settle before login.
    await driver.sleep(3000);


    console.log(
        "User registered successfully"
    );



    // ==========================
    // Login
    // ==========================

    const loginPage =
        new LoginPage(driver);



    await loginPage.open();



    await loginPage.login(
        username,
        password
    );



    // LoginPage clicks submit; wait for the authenticated route to stabilize.
    await driver.sleep(5000);



    return {
        username,
        email,
        password
    };

}


module.exports = createTestUser;
