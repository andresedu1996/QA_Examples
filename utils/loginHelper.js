const LoginPage = require("../pages/web/LoginPage");

/**
 * Log an existing web user in with the shared page-object workflow.
 * This does not create or dispose of the browser session.
 */
async function loginUser(driver, username, password) {

    const loginPage = new LoginPage(driver);


    await loginPage.open();


    await loginPage.login(
        username,
        password
    );


    // Allow Angular route changes triggered by LoginPage to settle.
    await driver.sleep(5000);


    console.log(
        "Logged in as:",
        username
    );
}


module.exports = loginUser;
