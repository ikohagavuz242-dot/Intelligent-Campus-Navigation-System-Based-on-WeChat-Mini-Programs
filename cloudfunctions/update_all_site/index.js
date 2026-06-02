// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

// 云函数入口函数
exports.main = async (event, context) => {
    return cloud.database().collection('site')
    .where({})
    .update({
      data: {
        campus_id: '5377d5c068332695011a2e867ca4a8e1'
      }
    })
}