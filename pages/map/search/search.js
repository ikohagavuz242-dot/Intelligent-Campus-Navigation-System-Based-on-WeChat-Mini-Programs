// pages/map/search/search.js
import media from '@data/media'

const db = wx.cloud.database()
const _ = db.command

Page({

  /**
   * 页面的初始数据
   */
  data: {
    content: null,
    search_id: 0,
    site_data: [],
    // result: []
    historyStorage: [], //历史搜索缓存
    hotSearch: [], //热门搜索缓存

    historyStorageShow: false,
    current: 1,

    isShow: true,
    isShoweye: true,

    //图标
    delete: media.delete,
    searchIcon: media.searchIcon,
    fire: media.fire,
    history: media.history,
    eyeshow: media.eyeshow,
    eyeclose: media.eyeclose,

    campus_name_list: [],
    campus_list: [],
    campus_id: null,
    choose: 0,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log(options.id)
    this.setData({
      search_id: options.id
    })
    // 历史搜索
    let that = this;
    //that.searchtype = options.searchtype;
    wx.getStorage({
      key: 'historyStorage',
      success(res) {
        //console.log(res.data)
        that.setData({
          historyStorageShow: true,
          historyStorage: res.data
        })
      }
    })
    this.getCampus()
  },

  getCampus() {
    db.collection('campus')
      .get()
      .then(res => {
        console.log('success', res)
        let campus_name_list = res.data.map(item => item.name)
        let campus_id = res.data[0]._id
        this.setData({
          campus_list: res.data,
          campus_name_list: campus_name_list,
          campus_id: campus_id
        })
        // 调用热门搜索
        this.gethotSearch()
      })
      .catch(err => {
        console.log('fail', err)
      })
  },

  // 切换校区
  changeCampus(e) {
    console.log('picker发送选择改变，携带值为', e.detail.value)
    console.log(this.data.campus_list)

    var choose = e.detail.value
    var campus_id = this.data.campus_list[e.detail.value]._id

    console.log('campus_id', campus_id);

    this.setData({
      choose: choose,
      campus_id: campus_id,
    })
    // 调用热门搜索
    this.gethotSearch()
  },

  //热门搜索的隐藏
  open_eye() {
    this.setData({
      isShoweye: false,
      isShow: !this.data.isShow,
    })
  },
  close_eye() {
    this.setData({
      isShoweye: true,
      isShow: !this.data.isShow,
    })
  },

  // 获取输入框的内容
  getContent(e) {
    this.setData({
      content: e.detail.value
    })
  },

  //保存历史搜索
  saveHistory() {
    var content = this.data.content
    var historyStorage = this.data.historyStorage
    // 判断历史记录是否超过10条
    if (historyStorage.length < 10) {
      // 判断历史记录中有没有搜索过的词条
      if (!historyStorage.includes(content)) {
        historyStorage.unshift(content); //未存在
      } else { //已存在
        let i = historyStorage.indexOf(content);
        historyStorage.splice(i, 1)
        historyStorage.unshift(content);
      }


    } else {
      // 判断历史记录中有没有搜索过的词条
      if (!historyStorage.includes(content)) {
        historyStorage.splice(9, 1) //删除最早的一个元素
        historyStorage.unshift(content); //未存在  
      }
      //有搜索记录，删除之前的旧记录，将新搜索值重新push到数组首位
      else { //已存在
        let i = historyStorage.indexOf(content);
        historyStorage.splice(i, 1)
        historyStorage.unshift(content);
      }
    }

    //储存搜索记录
    wx.setStorage({
      key: 'historyStorage',
      data: historyStorage
    })

  },

  //热门搜索
  gethotSearch() {
    var that = this
    wx.cloud.callFunction({
        name: 'rank',
        data: {
          current: that.data.current,
          campus_id: that.data.campus_id
        }
      })
      .then(res => {
        console.log('success', res.result.data.data)
        console.log('success', res.result.pagination)
        let data = res.result.data.data
        data.splice(10, 10) // 删除后10个元素s
        that.setData({
          hotSearch: data
        })
        console.log(that.data.hotSearch)

      })
      .catch(err => {
        console.log('fail', err)
      })
  },

  // 搜索
  goSearch() {
    console.log(this.data.content)
    var content = this.data.content
    var historyStorage = this.data.historyStorage
    var site_data = this.data.site_data
    var result = []
    console.log(historyStorage.length)
    if (content != "" && content != null) {
      this.saveHistory()
    }

    //加载搜索历史
    let that = this;
    wx.getStorage({
      key: 'historyStorage',
      success(res) {
        //console.log(res.data)
        that.setData({
          historyStorageShow: true,
          historyStorage: res.data
        })
      }
    })
    // console.log(this.data.historyStorage)

    if (content) {
      db.collection('site')
        .where(_.and([
          _.or([{
              name: db.RegExp({
                regexp: content, // 搜索的值
                options: 'i', // 不区分大小写
              })
            },
            {
              aliases: db.RegExp({
                regexp: content, // 搜索的值
                options: 'i', // 不区分大小写
              })
            }
          ]),
          {
            campus_id: this.data.campus_id
          }
        ]))
        .get()
        .then(res => {
          console.log('success', res)
          this.setData({
            result: res.data
          })
          if (this.data.result && this.data.result.length == 0) {
            wx.showToast({
              icon: 'none',
              title: '未找到结果',
            })
          }
        })
        .catch(err => {
          console.log('fail', err)
        })
    } else {
      wx.showToast({
        icon: 'error',
        title: '请输入内容',
      })
    }
  },

  //通过历史记录搜索
  goHistorySearch(e) {
    var contents = e.currentTarget.dataset.postname
    // console.log(contents)
    this.setData({
      content: contents
    })

    this.goSearch()

  },

  // 返回地图页并通过缓存传递参数
  tapback(e) {
    console.log(e)
    var data = e.currentTarget.dataset
    let search_id = this.data.search_id
    var pages = getCurrentPages();
    var prevPage = pages[pages.length - 2]; // 上一个页面
    if (search_id == 1) {
      // 直接调用上一个页面对象的setData()方法，把数据存到上一个页面中去
      prevPage.setData({
        start: data,
      });
    } else {
      prevPage.setData({
        end: data
      });
    }

    var id = e.currentTarget.id
    var _id = this.data.result[id]._id
    // 浏览次数加1
    wx.cloud.callFunction({
      name: 'browse',
      data: {
        _id: _id,
      },
      success(res) {
        console.log(res.result.stats)
        console.log("浏览量+1")
      },
      fail(err) {
        console.log(err);
      }
    })

    wx.navigateBack({})
  },


  // 清除搜索历史记录
  remove() {
    var _this = this
    wx.showModal({
      content: '确认清除所有历史记录?',
      success(res) {
        if (res.confirm) {
          wx: wx.removeStorage({
            key: 'historyStorage',
            success(res) {
              _this.setData({
                historyStorage: []
              })
              wx.setStorageSync("historyStorage", [])
            },
          })
        }
        else {
          console.log("点击取消")
        }
      },
    })
  }
})