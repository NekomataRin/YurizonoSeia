const { Schema, model } = require('mongoose')

// One document per checked user per server.
// Single / Average: the 100 most recent results (newest first)
// All time, for each kind of check: <Kind>Counts = range index -> count, <Kind>SumTicks = sum of the results in 0.0001%
// (whole numbers: no float drift), <Kind>Min / <Kind>Max = lowest / highest result (%). Migration v6 started them from
// the 100 recent results, so a user with more checks of a kind before it has fewer all-time results than Total
// Special = every special case together, <Kind>Special = which ones: special key ('72_7' = 72.7%) -> count. Those started with
// v1.14.0 (migration v8, from the 100 recent results too), so together they can be fewer than Special
const HowgayUser = new Schema({
    GuildID: { type: String, required: true },
    UserID: { type: String, required: true },
    Total: { type: Number, default: 0 },
    Special: { type: Number, default: 0 },
    Single: { type: [Number], default: undefined },
    Average: { type: [Number], default: undefined },
    SingleCounts: { type: Map, of: Number, default: undefined },
    AverageCounts: { type: Map, of: Number, default: undefined },
    SingleSpecial: { type: Map, of: Number, default: undefined },
    AverageSpecial: { type: Map, of: Number, default: undefined },
    SingleSumTicks: Number,
    AverageSumTicks: Number,
    SingleMin: Number,
    SingleMax: Number,
    AverageMin: Number,
    AverageMax: Number
})
HowgayUser.index({ GuildID: 1, UserID: 1 }, { unique: true })
HowgayUser.index({ UserID: 1 })      // every server of a user (/stamp-book)

// One document per server.
// Normal: tier index -> count, Special: special key ('72_7' = 72.7%) -> count
// Keys come from Assets/Howgay, so a new easter egg needs no change here
const HowgayGuild = new Schema({
    GuildID: { type: String, required: true, unique: true },
    Normal: { type: Map, of: Number, default: undefined },
    Special: { type: Map, of: Number, default: undefined }
})

module.exports = {
    HowgayUser: model('HowgayUser', HowgayUser),
    HowgayGuild: model('HowgayGuild', HowgayGuild)
}
