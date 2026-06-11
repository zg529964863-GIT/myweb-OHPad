(function (global) {
  'use strict';
  const Terminal = global.HarmonyTerminal = global.HarmonyTerminal || {};

  class LoginScreen extends HTMLElement {
    connectedCallback() { this.render(); }

    render() {
      this.innerHTML = `
        <main class="login-screen screen">
          <div class="ambient-orb orb-a"></div>
          <div class="ambient-orb orb-b"></div>
          <img class="login-logo" src="file/image/交鸿logo.png" alt="交鸿logo">
          <section class="login-card glass-card">
            <h1>鸿蒙物联调试终端</h1>
            <div class="login-kicker">HarmonyOS IoT Debug Terminal</div>
            <label>用户名<input id="loginUser" autocomplete="username" placeholder="请输入用户名" value="admin"></label>
            <label>密码<input id="loginPass" type="password" autocomplete="current-password" placeholder="请输入密码" value="123456"></label>
            <button class="touch-button login-submit">进入系统</button>
          </section>
          <div class="login-theme"><theme-toggle></theme-toggle></div>
        </main>`;
      this.querySelector('.login-submit').addEventListener('click', event => this.login(event.currentTarget));
    }

    login(button) {
      button.disabled = true;
      button.textContent = '正在进入...';
      setTimeout(() => {
        Terminal.session.login();
        Terminal.addLog({ level: 'success', source: 'auth', title: '登录成功', message: '演示模式进入系统' });
        Terminal.setState({ loggedIn: true, screen: 'home' });
      }, 520);
    }
  }

  customElements.define('login-screen', LoginScreen);
})(window);
