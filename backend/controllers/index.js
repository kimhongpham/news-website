module.exports = {
    // Admin Controllers
    adminArticleController: require('./adminArticleController'),
    adminCategoryController: require('./adminCategoryController'),
    adminUserController: require('./adminUserController'), // Dành cho Admin
    adminCommentController: require('./adminCommentController'),

    articleController: require('./articleController'),
    categoryController: require('./categoryController'),
    commentController: require('./commentController'),
    authController: require('./authController'),
    subscriptionController: require('./subscriptionController'),
    
    userController: require('./userController')  
};