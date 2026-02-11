const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: 'postgresql://neondb_owner:npg_5utiYfIQ8Hyg@ep-gentle-bonus-ahh659m3-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
    ssl: { rejectUnauthorized: false }
});

async function deployCurriculum() {
    try {
        console.log('Deploying C++ Mastery Curriculum (20 Lessons)...');

        const courseRes = await pool.query(`SELECT id FROM courses WHERE title = 'C++ Mastery'`);
        if (courseRes.rows.length === 0) {
            console.error('Course not found.');
            process.exit(1);
        }
        const courseId = courseRes.rows[0].id;

        const lessons = [
            {
                num: 1,
                title: 'Lesson 1: Introduction to C++',
                content: `
# Introduction to C++

C++ is a powerful programming language created by **Bjarne Stroustrup**. It is used to build operating systems, games, browsers, and more.

### Why Learn C++?
- **Fast** — One of the fastest languages
- **Control** — Direct access to memory and hardware
- **Foundation** — Makes learning other languages easier

### How C++ Works
You write code in a \`.cpp\` file. A **compiler** converts it into a program your computer can run.

### Your First Look
Run this code to see C++ in action:

:::terminal cpp
#include <iostream>

int main() {
    std::cout << "Welcome to C++!" << std::endl;
    return 0;
}
:::solution
#include <iostream>

int main() {
    std::cout << "Welcome to C++!" << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 2,
                title: 'Lesson 2: Your First Program',
                content: `
# Your First Program

Every C++ program starts with the \`main()\` function. Let's break down a simple program:

\`\`\`cpp
#include <iostream>

int main() {
    std::cout << "Hello World!" << std::endl;
    return 0;
}
\`\`\`

### Line by Line:
- **#include <iostream>** — Loads the input/output library
- **int main()** — The starting point of your program
- **std::cout** — Used to print text to the screen
- **"Hello World!"** — The text to display (called a string)
- **std::endl** — Moves to the next line
- **return 0** — Tells the system the program ran successfully

### Exercise
Print your own custom message!

:::terminal cpp
#include <iostream>

int main() {
    // TODO: Print "I am learning C++!"
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    std::cout << "I am learning C++!" << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 3,
                title: 'Lesson 3: Variables',
                content: `
# Variables — Storing Data

A **variable** is like a labeled box that stores a value.

\`\`\`cpp
int age = 20;         // Whole number
double price = 9.99;  // Decimal number
char grade = 'A';     // Single character
bool isOn = true;     // True or False
\`\`\`

### Data Types:
| Type | What it stores | Example |
|------|---------------|---------|
| \`int\` | Whole numbers | 5, -10, 100 |
| \`double\` | Decimals | 3.14, 99.99 |
| \`char\` | One character | 'A', 'z' |
| \`bool\` | True/False | true, false |

### Exercise
Create a variable and print it.

:::terminal cpp
#include <iostream>

int main() {
    int score = 100;
    
    // TODO: Create a variable called doubleScore = score * 2
    // TODO: Print doubleScore
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int score = 100;
    int doubleScore = score * 2;
    std::cout << "Double Score: " << doubleScore << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 4,
                title: 'Lesson 4: Strings and Text',
                content: `
# Working with Text

Use \`std::string\` to store words and sentences.

\`\`\`cpp
#include <iostream>
#include <string>

int main() {
    std::string name = "Aionyx";
    std::cout << "Hello, " << name << "!" << std::endl;
    return 0;
}
\`\`\`

### Useful String Functions:
- \`.length()\` — How many characters
- \`+\` — Join two strings together

### Exercise
Create a string with your name and print a greeting.

:::terminal cpp
#include <iostream>
#include <string>

int main() {
    // TODO: Create a string variable called name with your name
    // TODO: Print "Hello, " followed by the name
    
    return 0;
}
:::solution
#include <iostream>
#include <string>

int main() {
    std::string name = "Student";
    std::cout << "Hello, " << name << "!" << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 5,
                title: 'Lesson 5: Arithmetic Operators',
                content: `
# Math in C++

C++ supports all basic math operations:

\`\`\`cpp
int a = 10, b = 3;

int sum = a + b;       // 13
int diff = a - b;      // 7
int prod = a * b;      // 30
int quot = a / b;      // 3 (rounds down for int)
int rem = a % b;       // 1 (remainder)
\`\`\`

### Important!
When dividing two integers, C++ removes the decimal part. \`10 / 3 = 3\`, not 3.33.

### Exercise
Calculate the remainder of 25 divided by 7.

:::terminal cpp
#include <iostream>

int main() {
    int num1 = 25;
    int num2 = 7;
    
    // TODO: Calculate remainder using % operator
    // TODO: Print the remainder
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int num1 = 25;
    int num2 = 7;
    int remainder = num1 % num2;
    std::cout << "Remainder: " << remainder << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 6,
                title: 'Lesson 6: User Input',
                content: `
# Getting Input from the User

Use \`std::cin\` to read what the user types.

\`\`\`cpp
#include <iostream>

int main() {
    int age;
    std::cout << "Enter your age: ";
    std::cin >> age;
    std::cout << "You are " << age << " years old!" << std::endl;
    return 0;
}
\`\`\`

### How it works:
- \`std::cin >> variable\` reads input and stores it
- The \`>>\` arrows point INTO the variable

### Exercise
Since our IDE doesn't support live input, set a variable directly and print it.

:::terminal cpp
#include <iostream>
#include <string>

int main() {
    // TODO: Create a string variable called city with value "Mumbai"
    // TODO: Print "I live in " followed by the city
    
    return 0;
}
:::solution
#include <iostream>
#include <string>

int main() {
    std::string city = "Mumbai";
    std::cout << "I live in " << city << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 7,
                title: 'Lesson 7: Comparison Operators',
                content: `
# Comparing Values

Comparison operators return **true** (1) or **false** (0).

\`\`\`cpp
int x = 10, y = 5;

x == y   // false (equal?)
x != y   // true  (not equal?)
x > y    // true  (greater?)
x < y    // false (less?)
x >= 10  // true  (greater or equal?)
\`\`\`

### Exercise
Compare two numbers and print the result.

:::terminal cpp
#include <iostream>

int main() {
    int a = 50;
    int b = 20;
    
    // TODO: Print whether a is greater than b
    // Hint: std::cout << (a > b) prints 1 for true
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int a = 50;
    int b = 20;
    std::cout << "Is a > b? " << (a > b) << std::endl;
    std::cout << "Is a == b? " << (a == b) << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 8,
                title: 'Lesson 8: If-Else Statements',
                content: `
# Making Decisions

The \`if\` statement lets your program choose what to do.

\`\`\`cpp
if (condition) {
    // runs if true
} else {
    // runs if false
}
\`\`\`

### Example:
\`\`\`cpp
int age = 18;
if (age >= 18) {
    std::cout << "Adult" << std::endl;
} else {
    std::cout << "Minor" << std::endl;
}
\`\`\`

### Exercise
Check if a number is positive or negative.

:::terminal cpp
#include <iostream>

int main() {
    int num = -5;
    
    // TODO: If num >= 0, print "Positive"
    // TODO: Otherwise, print "Negative"
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int num = -5;
    if (num >= 0) {
        std::cout << "Positive" << std::endl;
    } else {
        std::cout << "Negative" << std::endl;
    }
    return 0;
}
:::
:::
`
            },
            {
                num: 9,
                title: 'Lesson 9: Else-If Chains',
                content: `
# Multiple Conditions

Use \`else if\` to check multiple conditions.

\`\`\`cpp
int score = 85;

if (score >= 90) {
    std::cout << "Grade A";
} else if (score >= 80) {
    std::cout << "Grade B";
} else if (score >= 70) {
    std::cout << "Grade C";
} else {
    std::cout << "Grade F";
}
\`\`\`

### Exercise
Build a grade checker.

:::terminal cpp
#include <iostream>

int main() {
    int score = 75;
    
    // TODO: If score >= 90, print "Grade A"
    // TODO: Else if score >= 80, print "Grade B"
    // TODO: Else if score >= 70, print "Grade C"
    // TODO: Otherwise, print "Grade F"
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int score = 75;
    if (score >= 90) {
        std::cout << "Grade A" << std::endl;
    } else if (score >= 80) {
        std::cout << "Grade B" << std::endl;
    } else if (score >= 70) {
        std::cout << "Grade C" << std::endl;
    } else {
        std::cout << "Grade F" << std::endl;
    }
    return 0;
}
:::
:::
`
            },
            {
                num: 10,
                title: 'Lesson 10: While Loops',
                content: `
# Repeating with While

A \`while\` loop repeats code as long as a condition is true.

\`\`\`cpp
int i = 1;
while (i <= 5) {
    std::cout << i << " ";
    i++;
}
// Output: 1 2 3 4 5
\`\`\`

### Be Careful!
Always update the variable inside the loop, or it will run forever!

### Exercise
Print a countdown from 5 to 1.

:::terminal cpp
#include <iostream>

int main() {
    int i = 5;
    
    // TODO: While i > 0, print i and decrease it by 1
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int i = 5;
    while (i > 0) {
        std::cout << i << " ";
        i--;
    }
    std::cout << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 11,
                title: 'Lesson 11: For Loops',
                content: `
# The For Loop

The most common loop in C++. Perfect when you know how many times to repeat.

\`\`\`cpp
for (int i = 1; i <= 5; i++) {
    std::cout << i << " ";
}
// Output: 1 2 3 4 5
\`\`\`

### Structure:
\`for (start; condition; update)\`
1. **start** — runs once at the beginning
2. **condition** — checked before each loop
3. **update** — runs after each loop

### Exercise
Print even numbers from 2 to 10.

:::terminal cpp
#include <iostream>

int main() {
    // TODO: Write a for loop from 2 to 10, step by 2
    // TODO: Print each number
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    for (int i = 2; i <= 10; i += 2) {
        std::cout << i << " ";
    }
    std::cout << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 12,
                title: 'Lesson 12: Arrays',
                content: `
# Arrays — Lists of Data

An **array** stores multiple values of the same type.

\`\`\`cpp
int numbers[4] = {10, 20, 30, 40};

std::cout << numbers[0]; // 10 (first element)
std::cout << numbers[3]; // 40 (last element)
\`\`\`

### Key Points:
- Arrays start at index **0**
- \`numbers[0]\` is the first item
- \`numbers[3]\` is the fourth item

### Exercise
Calculate the sum of all elements in an array.

:::terminal cpp
#include <iostream>

int main() {
    int nums[] = {10, 20, 30, 40};
    int sum = 0;
    
    // TODO: Use a for loop to add each element to sum
    // Hint: loop from 0 to 3
    
    std::cout << "Sum: " << sum << std::endl;
    return 0;
}
:::solution
#include <iostream>

int main() {
    int nums[] = {10, 20, 30, 40};
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        sum += nums[i];
    }
    std::cout << "Sum: " << sum << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 13,
                title: 'Lesson 13: Strings in Detail',
                content: `
# String Operations

Strings in C++ have many useful features.

\`\`\`cpp
#include <string>

std::string word = "Hello";

word.length();       // 5
word[0];             // 'H'
word + " World";     // "Hello World"
word.substr(0, 3);   // "Hel"
\`\`\`

### Exercise
Find the length of a string and print it.

:::terminal cpp
#include <iostream>
#include <string>

int main() {
    std::string name = "AIONYX";
    
    // TODO: Print the length of name using .length()
    // TODO: Print the first character using name[0]
    
    return 0;
}
:::solution
#include <iostream>
#include <string>

int main() {
    std::string name = "AIONYX";
    std::cout << "Length: " << name.length() << std::endl;
    std::cout << "First char: " << name[0] << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 14,
                title: 'Lesson 14: Functions',
                content: `
# Functions — Reusable Code

A **function** is a block of code you can call by name.

\`\`\`cpp
void sayHello() {
    std::cout << "Hello!" << std::endl;
}

int main() {
    sayHello(); // Calls the function
    return 0;
}
\`\`\`

### Why Functions?
- **Reuse** code without repeating it
- **Organize** your program into pieces
- **Easier** to read and debug

### Exercise
Create a function that prints a greeting.

:::terminal cpp
#include <iostream>

// TODO: Create a function called greet() that prints "Hello Student!"

int main() {
    // TODO: Call greet()
    
    return 0;
}
:::solution
#include <iostream>

void greet() {
    std::cout << "Hello Student!" << std::endl;
}

int main() {
    greet();
    return 0;
}
:::
:::
`
            },
            {
                num: 15,
                title: 'Lesson 15: Functions with Parameters',
                content: `
# Passing Data to Functions

Functions can take **parameters** (inputs) and **return** values.

\`\`\`cpp
int add(int a, int b) {
    return a + b;
}

int main() {
    int result = add(5, 3);
    std::cout << result; // 8
    return 0;
}
\`\`\`

### Key Points:
- \`int add(int a, int b)\` — takes 2 integers, returns an integer
- \`void greet()\` — takes nothing, returns nothing
- \`return\` sends a value back to where the function was called

### Exercise
Create a multiply function.

:::terminal cpp
#include <iostream>

// TODO: Create function int multiply(int x, int y) that returns x * y

int main() {
    // TODO: Call multiply(6, 7) and print the result
    
    return 0;
}
:::solution
#include <iostream>

int multiply(int x, int y) {
    return x * y;
}

int main() {
    std::cout << "Result: " << multiply(6, 7) << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 16,
                title: 'Lesson 16: References',
                content: `
# References — Aliases

A **reference** is another name for an existing variable. Changing the reference changes the original.

\`\`\`cpp
int x = 10;
int &ref = x;  // ref is an alias for x

ref = 20;
std::cout << x; // 20 (x changed too!)
\`\`\`

### Why References?
- Pass large data to functions without copying
- Let functions modify the original variable

### Exercise
Modify a variable through its reference.

:::terminal cpp
#include <iostream>

int main() {
    int health = 100;
    int &ref = health;
    
    // TODO: Set ref to 50
    // TODO: Print health (it should show 50)
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int health = 100;
    int &ref = health;
    ref = 50;
    std::cout << "Health: " << health << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 17,
                title: 'Lesson 17: Pointers',
                content: `
# Pointers — Memory Addresses

A **pointer** stores the memory address of another variable.

\`\`\`cpp
int x = 42;
int *ptr = &x;  // ptr holds the address of x

std::cout << ptr;   // prints the address
std::cout << *ptr;  // prints 42 (the value at that address)
\`\`\`

### Key Symbols:
- \`&x\` — "address of x"
- \`*ptr\` — "value at the address stored in ptr"

### Exercise
Change a variable's value using a pointer.

:::terminal cpp
#include <iostream>

int main() {
    int secret = 777;
    int *ptr = &secret;
    
    // TODO: Use *ptr to change secret to 999
    // TODO: Print secret
    
    return 0;
}
:::solution
#include <iostream>

int main() {
    int secret = 777;
    int *ptr = &secret;
    *ptr = 999;
    std::cout << "Secret: " << secret << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 18,
                title: 'Lesson 18: Classes and Objects',
                content: `
# Object-Oriented Programming

A **class** is a blueprint. An **object** is a thing built from that blueprint.

\`\`\`cpp
class Car {
public:
    std::string brand;
    int speed;
    
    void drive() {
        std::cout << brand << " is going " << speed << " km/h" << std::endl;
    }
};
\`\`\`

### Key Terms:
- **class** — the template
- **object** — an instance of the class
- **public** — accessible from outside the class

### Exercise
Create a Rectangle class with an area method.

:::terminal cpp
#include <iostream>

class Rectangle {
public:
    int width, height;
    
    // TODO: Create int getArea() that returns width * height
};

int main() {
    Rectangle rect;
    rect.width = 10;
    rect.height = 5;
    
    // TODO: Print rect.getArea()
    
    return 0;
}
:::solution
#include <iostream>

class Rectangle {
public:
    int width, height;
    int getArea() {
        return width * height;
    }
};

int main() {
    Rectangle rect;
    rect.width = 10;
    rect.height = 5;
    std::cout << "Area: " << rect.getArea() << std::endl;
    return 0;
}
:::
:::
`
            },
            {
                num: 19,
                title: 'Lesson 19: Inheritance',
                content: `
# Inheritance — Reusing Classes

A class can **inherit** from another class, getting all its features.

\`\`\`cpp
class Animal {
public:
    void eat() {
        std::cout << "Eating..." << std::endl;
    }
};

class Dog : public Animal {
public:
    void bark() {
        std::cout << "Woof!" << std::endl;
    }
};
\`\`\`

Now \`Dog\` can both \`eat()\` AND \`bark()\`!

### Exercise
Create a Bird class that inherits from Animal.

:::terminal cpp
#include <iostream>

class Animal {
public:
    void eat() {
        std::cout << "Eating..." << std::endl;
    }
};

// TODO: Create class Bird that inherits from Animal
// TODO: Add a void fly() method that prints "Flying..."

int main() {
    // TODO: Create a Bird object
    // TODO: Call eat() and fly()
    
    return 0;
}
:::solution
#include <iostream>

class Animal {
public:
    void eat() {
        std::cout << "Eating..." << std::endl;
    }
};

class Bird : public Animal {
public:
    void fly() {
        std::cout << "Flying..." << std::endl;
    }
};

int main() {
    Bird b;
    b.eat();
    b.fly();
    return 0;
}
:::
:::
`
            },
            {
                num: 20,
                title: 'Lesson 20: Polymorphism',
                content: `
# Polymorphism — Many Forms

**Polymorphism** lets different classes respond to the same function call in their own way.

\`\`\`cpp
class Shape {
public:
    virtual void draw() {
        std::cout << "Drawing shape" << std::endl;
    }
};

class Circle : public Shape {
public:
    void draw() override {
        std::cout << "Drawing circle" << std::endl;
    }
};
\`\`\`

### Key Word: \`virtual\`
The \`virtual\` keyword tells C++ to use the child class version of the function.

### Exercise
Create a Square class that overrides draw().

:::terminal cpp
#include <iostream>

class Shape {
public:
    virtual void draw() {
        std::cout << "Drawing Shape" << std::endl;
    }
};

// TODO: Create class Square that inherits from Shape
// TODO: Override draw() to print "Drawing Square"

int main() {
    // TODO: Create Shape *s = new Square();
    // TODO: Call s->draw()
    // TODO: delete s;
    
    return 0;
}
:::solution
#include <iostream>

class Shape {
public:
    virtual void draw() {
        std::cout << "Drawing Shape" << std::endl;
    }
};

class Square : public Shape {
public:
    void draw() override {
        std::cout << "Drawing Square" << std::endl;
    }
};

int main() {
    Shape *s = new Square();
    s->draw();
    delete s;
    return 0;
}
:::
:::
`
            }
        ];

        // Update Database
        await pool.query('DELETE FROM course_pages WHERE course_id = $1', [courseId]);

        for (const lesson of lessons) {
            await pool.query(`
                INSERT INTO course_pages (course_id, page_number, title, content)
                VALUES ($1, $2, $3, $4)
            `, [courseId, lesson.num, lesson.title, lesson.content]);
        }

        console.log('--- CURRICULUM DEPLOYED ---');
        console.log(`Course: C++ Mastery`);
        console.log(`Total Lessons: ${lessons.length}`);
        console.log('Each lesson has exercises with solutions.');

        process.exit(0);

    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

deployCurriculum();
