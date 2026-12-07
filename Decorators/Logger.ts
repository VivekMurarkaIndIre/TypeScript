export{};
function Logger(logString: string) {
    return function(constructor: Function) {
        console.log("Class decorator called");
        console.log(logString); // this displays Logging... 
        console.log(constructor); // this display [Function: Person]
    }
}

function Logger2(target:any, logString: string)  {
        console.log("Function decorator called");
        console.log(logString); // this displays Logging... 
        console.log(); // this display [Function: Person]
    }


@Logger("Logging...  ")
class Person {
    name: string;
    job: string;
    constructor(name: string) {
        this.name = name;
    }
    @Logger2
    _setJob(job: string) {
        this.job = job;
    }
}

const person = new Person("John");
// Printed after creating an instance with new Person("John") (line 17).
// This is regular execution, not decorator-related.
console.log("Person name: ", person.name); // this displays Person name: John