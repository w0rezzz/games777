// Run from the repository root with Node.js: node poker-check.cjs
// Add --reference for exhaustive dealer repurchases on four benchmark draws.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync('index.html','utf8').replace(/\r/g,'');
const engine=src.slice(src.indexOf('const SUITS ='),src.indexOf('function rebuildBuilderDeck'));
const check=()=>{
const rules={six:1,buy:1,cover:5,double:1,ante:0,retry:1,returnIns:1,insCap:2};
const [j,k,f,a,b,up,...bot]='11♠ 13♣ 4♦ 5♣ 5♦ 7♦ 6♦ 7♠ 2♠ 3♠ 3♥'
    .split(' ').map(id=>FULL_DECK.find(c=>c.id===id));
const deck=FULL_DECK.filter(c=>![j,k,f,a,b,up,...bot].includes(c));
function maxSwap(){return 5}
function drawLimit(){return deck.length-6}
const data=analyzeBoxDecisions({cards:[j,k,f,a,b],exchangePaid:0,antePaid:1},up,new Set(bot.map(c=>c.id)));
console.log('First actions',data.actions);
assert.equal(data.bestExchange.n,10660);
assert.deepEqual(data.bestExchange.dropIndices,[0,1,2]);
assert.deepEqual(data.bestExchange.hist,[0,0,7450,1664,1388,0,0,119,39,0,0]);
assert.ok(Math.abs(data.bestExchange.ev+0.41082603456)<0.01);
assert.ok(Math.abs(data.evBet+0.62478522760936)<1e-10);
const sample=str=>str.split(' ').map(id=>FULL_DECK.find(c=>c.id===id));
for(const [hand,payout] of [
    ['14♠ 13♥ 4♣ 4♦ 7♠',2],
    ['14♠ 14♥ 4♣ 4♦ 7♠ 8♥',2],
    ['14♠ 14♥ 4♣ 4♦ 7♠ 7♥',4],
    ['14♠ 14♥ 14♦ 4♣ 4♦ 4♠',14],
    ['2♠ 3♠ 4♠ 5♠ 6♠ 7♠',100],
    ['14♠ 13♠ 12♠ 11♠ 10♠ 9♠',150],
    ['14♠ 2♣ 3♥ 4♦ 5♠',4]
])assert.equal(evaluateRussianHand(sample(hand)).totalPayout,payout,hand);
const freq=Array(11).fill(0);
forEachCombo(FULL_DECK,5,h=>freq[evaluate5Cards(h).rank]++);
assert.deepEqual(freq,[1135260,167280,1098240,123552,54912,10200,5108,3744,624,36,4]);
console.log('Five-card frequencies OK',freq);
const idx=dealerIndex(up,deck,true);
for(let k=0;k<=5;k++){
    const draw=deck.slice(4,4+k),free=deck.filter(c=>!draw.includes(c));
    const score=evaluate5Cards([j,a,b,f,deck[0]]).score;
    const odds=dealerOdds(idx,draw,score);
    let ng=0,w=0,l=0,n=0;
    forEachCombo(free,4,arr=>{
        const d=scoreFive([up,...arr]);
        n++;
        if(!d.rank)ng++;else if(d.score<score)w++;else if(d.score>score)l++;
    });
    assert.deepEqual(odds,{noGame:ng/n,w:w/n,l:l/n});
}
console.log('Dealer comparisons with 0–5 removed cards OK');
if(process.argv.includes('--reference')){
    const full=dealerIndex(up,deck,true,true);
    for(const [drop,ev] of [[[0,1,2],-0.41082603456],[[2,3,4],-0.78163843830],[[0,2],-0.50849902972],[[2],-0.96742425253]]){
        const result=forecast([j,k,f,a,b],drop,deck,full);
        assert.ok(Math.abs(result.ev-ev)<1e-8);
        console.log('Exact including dealer buy',drop,result.ev);
    }
}
};
const code=check.toString();
new Function('assert','process',engine+'\n'+code.slice(code.indexOf('{')+1,code.lastIndexOf('}')))(assert,process);
