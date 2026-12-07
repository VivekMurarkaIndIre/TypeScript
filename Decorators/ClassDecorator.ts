//A class decorator is applied to the constructor of a class. It can modify or completely replace the class.

//Scenario: We want to automatically "tag" every bank account with a creation timestamp 
//and a bank branch name without writing it in the constructor.
function BranchTag(branchName: string) {
    return function (target: Function) {
      target.prototype.branch = branchName;
      target.prototype.createdAt = new Date();
    };
  }
  
  @BranchTag('Downtown Fidi')
  class BankAccount {
    constructor(public owner: string) {}
  }
  
  const myAccount = new BankAccount('Alice');
  console.log((myAccount as any).branch); // Output: Downtown Fidi