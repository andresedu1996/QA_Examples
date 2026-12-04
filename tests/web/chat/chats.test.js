const { expect } = require("chai");

const buildDriver =
    require("../../../utils/driver");


const createTestUser =
    require("../../../utils/createTestUser");


const ChatPage =
    require("../../../pages/web/ChatPage");


// Smoke test: confirms the authenticated chat list can be loaded and read.
describe("Web Chats", function () {


    let driver;

    let chatPage;

    let user;



    this.timeout(60000);



    before(async function () {


        driver =
            await buildDriver();



        // The helper provisions an authenticated user for this browser session.
        user =
            await createTestUser(driver);



        chatPage =
            new ChatPage(driver);


    });



    after(async function () {

        if (driver) await driver.quit();

    });



    // Keep the assertion broad; environments can have different seeded chats.
    it("should print visible chats", async function () {


        await chatPage.openChats();



        const chats =
            await chatPage.getVisibleChats();



        expect(chats)
            .to.be.an("array");


    });


});
