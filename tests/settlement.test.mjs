import {test} from 'node:test';import assert from 'node:assert/strict';import {Interface} from 'ethers';
import {ADDRESSES,ROUTER_ABI,parseAmount,minimumOutput,buildSwap,quoteSwap,assertMainnet} from '../src/settlement.js';
const account='0x1111111111111111111111111111111111111111',now=1700000000000;
const base={account,amountIn:1000n,amountOut:900n,fee:500,slippageBps:50,quotedAt:now,now};const abi=new Interface(ROUTER_ABI);
test('decimal input keeps exact token units and rejects malformed values',()=>{assert.equal(parseAmount('0.000000000000000001','sell'),1n);assert.equal(parseAmount('1.123456','buy'),1123456n);for(const n of ['0','-1','1e3','NaN','1.1234567'])assert.throws(()=>parseAmount(n,'buy'));assert.throws(()=>parseAmount('1','invalid'));});
test('minimum output rounds down and cannot be zero or unlimited slippage',()=>{assert.equal(minimumOutput(10000n,50),9950n);assert.throws(()=>minimumOutput(1n,50));assert.throws(()=>minimumOutput(100n,10000));});
test('sell sends ETH only to fixed router and USDT only to caller',()=>{const tx=buildSwap({...base,direction:'sell'});assert.equal(tx.to,ADDRESSES.ROUTER);assert.equal(tx.value,1000n);assert.equal(tx.chainId,1);const calls=abi.decodeFunctionData('multicall',tx.data)[0];const p=abi.decodeFunctionData('exactInputSingle',calls[0])[0];assert.equal(p.recipient,account);assert.equal(p.tokenIn,ADDRESSES.WETH);assert.equal(p.tokenOut,ADDRESSES.USDT);assert.equal(p.amountOutMinimum,895n);assert.equal(p.sqrtPriceLimitX96,0n);assert.equal(calls[1],abi.encodeFunctionData('refundETH'));});
test('buy unwraps WETH atomically into connected wallet',()=>{const tx=buildSwap({...base,direction:'buy'});assert.equal(tx.value,0n);const calls=abi.decodeFunctionData('multicall',tx.data)[0];assert.equal(calls.length,2);const p=abi.decodeFunctionData('exactInputSingle',calls[0])[0];assert.equal(p.recipient,ADDRESSES.ROUTER);assert.equal(p.tokenIn,ADDRESSES.USDT);const unwrap=abi.decodeFunctionData('unwrapWETH9',calls[1]);assert.equal(unwrap[0],895n);assert.equal(unwrap[1],account);});
test('expired, future, invalid route and invalid deadline fail closed',()=>{for(const patch of [{quotedAt:now-30001},{quotedAt:now+1},{fee:42},{direction:'withdraw'},{amountIn:0n},{deadline:1700000900},{account:'0x0000000000000000000000000000000000000000'}])assert.throws(()=>buildSwap({...base,direction:'sell',...patch}));});
test('quoteSwap rejects missing or malformed latest block timestamps',async t=>{
  t.mock.method(Date,'now',()=>now);
  const seconds=now/1000;
  for(const block of [null,{},{timestamp:NaN},{timestamp:String(seconds)},{timestamp:seconds+0.5},{timestamp:seconds-181},{timestamp:seconds+181}]){
    const provider={getNetwork:async()=>({chainId:1n}),getBlock:async()=>block};
    await assert.rejects(quoteSwap(provider,{direction:'sell',amountIn:1n}),{message:'Ethereum data is stale. Try another wallet RPC.'});
  }
});
test('network guard rejects all non Ethereum mainnet networks',async()=>{await assertMainnet({getNetwork:async()=>({chainId:1n})});await assert.rejects(assertMainnet({getNetwork:async()=>({chainId:11155111n})}));});
