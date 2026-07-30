const RegisterPage = require("../pages/web/RegisterPage");
const LoginPage = require("../pages/web/LoginPage");


async function createTestUser(driver) {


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



    await driver.sleep(5000);



    return {
        username,
        email,
        password
    };

}


module.exports = createTestUser;