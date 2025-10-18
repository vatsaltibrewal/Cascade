import type { Address } from 'viem';

// ---- Addresses 
export const ADDR = {
  RWA:        process.env.NEXT_PUBLIC_ADDR_RWA as Address,
  DEBT:       process.env.NEXT_PUBLIC_ADDR_DEBT as Address,
  ROUTER:     process.env.NEXT_PUBLIC_ADDR_ROUTER as Address,     // PriceFeedRouter
  ORACLE:     process.env.NEXT_PUBLIC_ADDR_ORACLE as Address,     // RiskOracle
  COMPLIANCE: process.env.NEXT_PUBLIC_ADDR_COMPLIANCE as Address, // ComplianceVerifierMock
  CONTROLLER: process.env.NEXT_PUBLIC_ADDR_CONTROLLER as Address, // RehypoController
  VAULT:      process.env.NEXT_PUBLIC_ADDR_VAULT as Address,      // RWA4626Vault
} satisfies Record<string, Address>;

export const abiERC20 = [
  { type:'function', stateMutability:'view', name:'balanceOf', inputs:[{name:'owner',type:'address'}], outputs:[{type:'uint256'}] },
  { type:'function', stateMutability:'view', name:'allowance', inputs:[{name:'owner',type:'address'},{name:'spender',type:'address'}], outputs:[{type:'uint256'}] },
  { type:'function', stateMutability:'view', name:'decimals',  inputs:[], outputs:[{type:'uint8'}] },
  { type:'function', stateMutability:'nonpayable', name:'approve', inputs:[{name:'spender',type:'address'},{name:'amount',type:'uint256'}], outputs:[{type:'bool'}] },
  { type:'function', stateMutability:'view', name:'symbol', inputs:[], outputs:[{type:'string'}] },
] as const;

export const abi4626 = [
  { type:'function', stateMutability:'view', name:'asset',        inputs:[], outputs:[{type:'address'}] },
  { type:'function', stateMutability:'view', name:'totalAssets',  inputs:[], outputs:[{type:'uint256'}] },
  { type:'function', stateMutability:'view', name:'totalSupply',  inputs:[], outputs:[{type:'uint256'}] },
  { type:'function', stateMutability:'view', name:'balanceOf',    inputs:[{name:'owner',type:'address'}], outputs:[{type:'uint256'}] },
  { type:'function', stateMutability:'nonpayable', name:'deposit', inputs:[{name:'assets',type:'uint256'},{name:'receiver',type:'address'}], outputs:[{type:'uint256'}] },
  { type:'function', stateMutability:'nonpayable', name:'redeem',  inputs:[{name:'shares',type:'uint256'},{name:'receiver',type:'address'},{name:'owner',type:'address'}], outputs:[{type:'uint256'}] },
] as const;

export const abiVault = [
  ...abi4626,
  { type:'function', stateMutability:'nonpayable', name:'borrow', inputs:[{name:'debtAmt',type:'uint256'}], outputs:[] },
  { type:'function', stateMutability:'nonpayable', name:'repay',  inputs:[{name:'amt',type:'uint256'}], outputs:[] },
] as const;

export const abiOracle = [
  { type:'function', stateMutability:'view', name:'policyOf', inputs:[{name:'asset',type:'address'}],
    outputs:[{ type:'tuple', components:[
      {name:'maxLtvBps', type:'uint96'},
      {name:'maxDepth',  type:'uint8'},
      {name:'validUntil',type:'uint64'},
      {name:'flags',     type:'uint8'},
    ]}] },
  { type:'function', stateMutability:'nonpayable', name:'pushPolicyBySigner',
    inputs:[{name:'asset',type:'address'},
      {name:'p', type:'tuple', components:[
        {name:'maxLtvBps', type:'uint96'},
        {name:'maxDepth',  type:'uint8'},
        {name:'validUntil',type:'uint64'},
        {name:'flags',     type:'uint8'},
    ]}],
    outputs:[] },
] as const;

export const abiRouter = [
  { type:'function', stateMutability:'view', name:'priceE18', inputs:[{name:'asset',type:'address'}],
    outputs:[{name:'priceE18',type:'uint256'},{name:'lastUpdate',type:'uint256'}] },
] as const;

export const abiCompliance = [
  { type:'function', stateMutability:'view', name:'allowed',   inputs:[{name:'user',type:'address'}], outputs:[{type:'bool'}] },
  { type:'function', stateMutability:'nonpayable', name:'setAllowed', inputs:[{name:'user',type:'address'},{name:'ok',type:'bool'}], outputs:[] },
] as const;

export const abiController = [
  { type:'function', stateMutability:'view', name:'userDepth', inputs:[{name:'user',type:'address'}], outputs:[{type:'uint8'}] },
] as const;
