const { SendMemberLog } = require('../../Functions/Server/member-log')

module.exports = async (client, member) => SendMemberLog(member, 'Goodbye')
