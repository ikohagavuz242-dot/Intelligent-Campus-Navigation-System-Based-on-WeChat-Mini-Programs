// app.js
App({
  /**
   * 生命周期函数--监听页面加载
   */
  onLaunch() {
    // 在调用云开发各 API 前，需先调用初始化方法 init 一次
    wx.cloud.init({
      env: 'cloud1-4g4z3eune1903c40', // 云开发id
      traceUser: true,
    })
  },

  globalData: {
    userInfo: null,
    mapRefresh: false,
    siteRefresh: false,
    schoolRefresh: false,
    schoolguideRefresh: false,
    introductionRefresh: false
  }
})