document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  if (!token || !user) {
    handleLogout();
    return;
  }

  const userService = new UserService(API_BASE, token);
  const profilePage = new ProfilePage(userService);
  const authorHandler = new AuthorApplicationHandler();
  const authorInfoHandler = new AuthorInfoHandler(userService);

  window.profilePageInstance = profilePage;
  window.authorInfoHandlerInstance = authorInfoHandler;

  try {
    await profilePage.init();
    authorHandler.init();
    authorInfoHandler.init();
  } catch (error) {
    console.error(error);
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
      messageDiv.textContent = 'Có lỗi khi tải trang. Vui lòng thử lại sau.';
      messageDiv.className = 'alert alert-danger show';
    }
  }
});
