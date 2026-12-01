const hash32=(a,b,c)=>{
 let h=Math.imul(a|0,0x9E3779B1)^Math.imul((b|0)+0x7F4A7C15,0x85EBCA6B)^Math.imul((c|0)+0x165667B1,0xC2B2AE35);
 h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;h=Math.imul(h,0x297A2D39);h^=h>>>15;
 return (h>>>0)/4294967296;
};
