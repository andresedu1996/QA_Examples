const LoginPage = require("../pages/web/LoginPage");


async function loginUser(driver, username, password) {

    const loginPage = new LoginPage(driver);


    await loginPage.open();


    await loginPage.login(
        username,
        password
    );


    // Wait for Angular navigation
    await driver.sleep(5000);


    console.log(
        "Logged in as:",
        username
    );
}


module.exports = loginUser;