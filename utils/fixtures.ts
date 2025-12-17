import {test as base} from '@playwright/test';
import { RequestHandler } from './request-handler';
import { APILogger } from './logger';

//Fixtures are functions the behave the same way as before/after hooks, u create this function once and use it on any specific test u want; acts like DI (dependcy injection)

//TestOptions are used only in Typescript (main reasons: intellisense and compile-time checks), they are not needed in Javascript
export type TestOptions = {
    api: RequestHandler
}

// extend is not extends, `extend` is a Playwright function used to define custom fixtures
export const test = base.extend<TestOptions>({

    // api is a key "name" for the fixture and the asnyc function is a value, just like json object
    api: async ({request}, use) => {

        const baseURL = "https://conduit-api.bondaracademy.com/api"
        const logger = new APILogger()
        //All code here: before the use method is executed as precondition for the test (Setup)
        const requestHandler = new RequestHandler(request, baseURL, logger);
        await use(requestHandler);
        //All code here: after the use method is executed after the test (Teardown)
    }
})