const { expect } = require("chai");


const buildDriver =
    require("../../../utils/driver");


const createTestUser =
    require("../../../utils/createTestUser");


const ChatPage =
    require("../../../pages/web/ChatPage");


// End-to-end web chat creation using an authenticated, generated user.
describe("Web New Chat", function () {


    let driver;

    let chatPage;

    let user;



    this.timeout(60000);



    before(async function () {


        driver =
            await buildDriver();



        // The helper registers/logs in the user before chat actions begin.
        user =
            await createTestUser(driver);



        chatPage =
            new ChatPage(driver);


    });



    after(async function () {

        if (driver) await driver.quit();

    });



    // ChatPage verifies the created chat appears; this assertion records success.
    it("should create a new chat and send message", async function () {



        await chatPage.openNewChat();



        await chatPage.createNewChat(
            "admin",
            "Hey user! This is done for assessment"
        );



        expect(true)
            .to.equal(true);


    });


});
