import {test} from "node:test";
import assert from "node:assert/strict";
import {weddingDateParts,weddingCountdown} from "../lib/wedding-date";
test("Vietnamese date uses Vietnam timezone, retains accents and rejects impossible dates",()=>{
 const date=weddingDateParts("2027-03-21");
 assert.ok(date);
 assert.equal(date.day,"21");
 assert.equal(date.month,"03");
 assert.equal(date.year,"2027");
 assert.match(date.weekday,/Chủ nhật/i);
 assert.equal(weddingDateParts("2027-02-29"),null);
});
test("countdown is deterministic in Vietnam timezone and stops at zero",()=>{
 const event=Date.parse("2027-03-21T11:00:00+07:00");
 assert.deepEqual(weddingCountdown("2027-03-21","11:00",event-90061000),[1,1,1,1]);
 assert.deepEqual(weddingCountdown("2027-03-21","11:00",event+1000),[0,0,0,0]);
 assert.equal(weddingCountdown("2027-03-21","25:00",event),null);
});
