import { test } from "../utils/fixtures";
import { expect } from "@playwright/test";

let authToken: string;

test.beforeAll("Get Token", async ({ api }) => {
  api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/users/login")
    .body({
      user: { email: "Testing-Zye@gmail.com", password: "Testing123@" },
    });

  const tokenResponseJson = await api.postRequest(200);
  return (authToken = "Token " + tokenResponseJson.user.token);
});

test("Get Articles", async ({ api }) => {
  const response = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  console.log(response);
  expect(response.articles.length).toBeLessThanOrEqual(101);
  expect(response.articlesCount).toBeLessThanOrEqual(10);
});

test("Create and Delete Article", async ({ api }) => {
  api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .headers({ Authorization: authToken })
    .body({
      article: {
        title: "testing articles 123",
        description: "mind ur owns",
        body: "kool",
        tagList: ["intertesting"],
      },
    });

  const responseJson = await api.postRequest(201);

  const slugId = responseJson.article.slug;

  const articleResponse = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .headers({ Authorization: authToken })
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  expect(articleResponse.articles[0].title).toEqual(responseJson.article.title);

  api
    .url("https://conduit-api.bondaracademy.com/api")
    .path(`/articles/${slugId}`);
  await api.deleteRequest(201);

  const articleResponse2 = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .headers({ Authorization: authToken })
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  expect(articleResponse2.articles[0].title).not.toEqual(
    responseJson.article.title
  );
});

test("Create, Update and Delete Article", async ({ api }) => {
  const responseJson = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .headers({ Authorization: authToken })
    .body({
      article: {
        title: "testing articles 123",
        description: "mind ur owns",
        body: "kool",
        tagList: ["intertesting"],
      },
    })
    .postRequest(201);

  const slugId = responseJson.article.slug;

  const updateArticleResponse = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path(`/articles/${slugId}`)
    .headers({ Authorization: authToken })
    .body({
      article: {
        title: "updated testing articles",
        description: "mind ur owns",
        body: "kool",
        tagList: ["intertesting"],
        slug: slugId,
      },
    })
    .putRequest(200);

  const newSlugId = updateArticleResponse.article.slug;

  const articleResponse = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .headers({ Authorization: authToken })
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  expect(articleResponse.articles[0].title).toEqual(
    updateArticleResponse.article.title
  );

  await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path(`/articles/${newSlugId}`)
    .headers({ Authorization: authToken })
    .deleteRequest(204);

  const articleResponse2 = await api
    .url("https://conduit-api.bondaracademy.com/api")
    .path("/articles")
    .headers({ Authorization: authToken })
    .params({ limit: 10, offset: 0 })
    .getRequest(200);

  expect(articleResponse2.articles[0].title).not.toEqual(
    updateArticleResponse.article.title
  );
});


