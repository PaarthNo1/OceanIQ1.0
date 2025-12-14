const express = require('express');
const newsRouter = express.Router();
const adminmiddleware = require('../Middleware/adminmiddleware.js')
const { createPost, getNews, getNewsById, updateNews, deleteNews, getRecommendedNews } = require('../controller/news.js');
const { getSummary, getComparisonSummary } = require('../controller/summary.js');
const upload = require('../Middleware/multer.js');
const usermiddleware = require('../Middleware/Auth.js')



newsRouter.post("/createNews", adminmiddleware, upload.single("image"), createPost);
newsRouter.get("/getNews", getNews);
newsRouter.get("/getNews/:id", usermiddleware, getNewsById);
newsRouter.get("/recommend/:id", usermiddleware, getRecommendedNews);
newsRouter.put("/updateNews/:id", adminmiddleware, upload.single("image"), updateNews);
newsRouter.delete("/deleteNews/:id", adminmiddleware, deleteNews);
newsRouter.post("/summary", getSummary);
newsRouter.post("/comparison-summary", getComparisonSummary);


module.exports = newsRouter;