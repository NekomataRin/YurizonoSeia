const { model, Schema } = require('mongoose')

// The last changelog posted in an announcement channel: a new version announces itself once (Functions/Server/announce.js)
const Announced = new Schema({
    Channel: { type: String, required: true },
    Posted: String          // like package.json: "2.0.0"
})
Announced.index({ Channel: 1 }, { unique: true })

module.exports = model('Announced', Announced)
