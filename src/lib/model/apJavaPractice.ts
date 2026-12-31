export type APJavaTopic = 'classes' | 'strings' | 'arraylist' | 'two-d-arrays';

export interface APJavaQuestion {
	prompt: string;
	code: string;
	options: string[];
	answer: number;
	explanation: string;
}

export const AP_JAVA_TOPICS: Record<APJavaTopic, string> = {
	classes: 'Classes and methods',
	strings: 'Strings',
	arraylist: 'ArrayList',
	'two-d-arrays': 'Two-dimensional arrays'
};

export const AP_JAVA_DIAGNOSTIC: Record<APJavaTopic, APJavaQuestion> = {
	classes: {
		prompt: 'What is printed?',
		code: 'int value = 4;\nchange(value);\nSystem.out.println(value);\n\npublic static void change(int n) {\n    n = 9;\n}',
		options: ['4', '9', '0', 'The code does not compile'],
		answer: 0,
		explanation:
			'Java passes the value of a primitive argument. The parameter n is a separate local variable, so changing it does not change value.'
	},
	strings: {
		prompt: 'What does this expression evaluate to?',
		code: '"computer".substring(1, 4)',
		options: ['"com"', '"omp"', '"ompu"', '"puter"'],
		answer: 1,
		explanation:
			'substring includes the character at the starting index and excludes the character at the ending index. Indexes 1, 2, and 3 form "omp".'
	},
	arraylist: {
		prompt: 'What is printed?',
		code: 'ArrayList<Integer> nums = new ArrayList<Integer>();\nnums.add(8);\nnums.add(3);\nnums.add(5);\nnums.remove(1);\nSystem.out.println(nums);',
		options: ['[8, 3, 5]', '[8, 5]', '[3, 5]', '[8, 3]'],
		answer: 1,
		explanation:
			'For an ArrayList<Integer>, remove(1) removes the element at index 1. The value 3 is removed, leaving [8, 5].'
	},
	'two-d-arrays': {
		prompt: 'What is the value of grid.length + grid[0].length?',
		code: 'int[][] grid = {{2, 4, 6}, {1, 3, 5}};',
		options: ['2', '3', '5', '6'],
		answer: 2,
		explanation:
			'grid.length is the number of rows (2), and grid[0].length is the number of columns in the first row (3). Their sum is 5.'
	}
};

export const AP_JAVA_PRACTICE: Record<APJavaTopic, APJavaQuestion[]> = {
	classes: [
		{
			prompt: 'What is printed?',
			code: 'class Player {\n    private int score;\n    public Player(int start) { score = start; }\n    public void add(int points) { score += points; }\n    public int getScore() { return score; }\n}\nPlayer p = new Player(10);\np.add(4);\nSystem.out.println(p.getScore());',
			options: ['10', '4', '14', 'The code does not compile'],
			answer: 2,
			explanation:
				'The constructor initializes score to 10. Calling add(4) updates the instance variable to 14, which getScore returns.'
		},
		{
			prompt: 'What is printed?',
			code: 'int[] data = {2, 5};\nupdate(data);\nSystem.out.println(data[0]);\n\npublic static void update(int[] values) {\n    values[0] = 7;\n}',
			options: ['2', '5', '7', 'The code does not compile'],
			answer: 2,
			explanation:
				'The array reference is passed to the method. Both data and values refer to the same array, so changing an element is visible to the caller.'
		},
		{
			prompt: 'Which statement about a static method is correct?',
			code: 'public static int doubleIt(int n) {\n    return 2 * n;\n}',
			options: [
				'It must be called on an object instance',
				'It can be called using the class name',
				'It can directly use any instance variable',
				'It cannot return a value'
			],
			answer: 1,
			explanation:
				'A static method belongs to the class and can be called with the class name, such as Math.abs(-3). It cannot directly access instance members without an object.'
		}
	],
	strings: [
		{
			prompt: 'What is printed?',
			code: 'String word = "java";\nword.toUpperCase();\nSystem.out.println(word);',
			options: ['JAVA', 'java', 'Java', 'The code does not compile'],
			answer: 1,
			explanation:
				'Strings are immutable. toUpperCase returns a new String, and word is unchanged because the returned value was not assigned.'
		},
		{
			prompt: 'What is printed?',
			code: 'String a = new String("AP");\nString b = new String("AP");\nSystem.out.println(a.equals(b) + " " + (a == b));',
			options: ['true true', 'true false', 'false true', 'false false'],
			answer: 1,
			explanation:
				'equals compares String contents, so it is true. The two new expressions create distinct objects, so == is false.'
		},
		{
			prompt: 'What does this expression evaluate to?',
			code: '"programming".substring(3, 7)',
			options: ['"prog"', '"gram"', '"gramm"', '"ramm"'],
			answer: 1,
			explanation:
				'The start index is included and the end index is excluded. Characters at indexes 3 through 6 are "gram".'
		}
	],
	arraylist: [
		{
			prompt: 'What is the list after these statements?',
			code: 'ArrayList<String> words = new ArrayList<String>();\nwords.add("red");\nwords.add(0, "blue");\nwords.set(1, "green");',
			options: ['[red, blue]', '[blue, green]', '[green, blue]', '[red, green]'],
			answer: 1,
			explanation:
				'After the first add, the list is [red]. Adding at index 0 gives [blue, red]. Setting index 1 replaces red with green.'
		},
		{
			prompt: 'What is printed?',
			code: 'ArrayList<Integer> nums = new ArrayList<Integer>();\nnums.add(2);\nnums.add(4);\nnums.add(6);\nint sum = 0;\nfor (int i = 0; i < nums.size(); i++) {\n    sum += nums.get(i);\n}\nSystem.out.println(sum);',
			options: ['6', '10', '12', '24'],
			answer: 2,
			explanation: 'The loop visits indexes 0, 1, and 2, adding 2 + 4 + 6 for a total of 12.'
		},
		{
			prompt: 'Which condition safely visits every element of a nonempty ArrayList named items?',
			code: 'for (int i = 0; CONDITION; i++) {\n    System.out.println(items.get(i));\n}',
			options: [
				'i <= items.size()',
				'i < items.size()',
				'i < items.size() - 1',
				'i <= items.size() - 1'
			],
			answer: 1,
			explanation:
				'Valid ArrayList indexes range from 0 through size() - 1. Using i < items.size() visits each valid index and stops before size().'
		}
	],
	'two-d-arrays': [
		{
			prompt: 'What is printed?',
			code: 'int[][] values = {{1, 2, 3}, {4, 5, 6}};\nSystem.out.println(values[1][0] + values[0][2]);',
			options: ['4', '6', '7', '9'],
			answer: 2,
			explanation: 'values[1][0] is 4 and values[0][2] is 3. Adding them gives 7.'
		},
		{
			prompt: 'How many times does the inner statement execute?',
			code: 'int[][] table = {{1, 2}, {3, 4}, {5, 6}};\nint count = 0;\nfor (int row = 0; row < table.length; row++) {\n    for (int col = 0; col < table[row].length; col++) {\n        count++;\n    }\n}',
			options: ['3', '5', '6', '9'],
			answer: 2,
			explanation:
				'There are 3 rows and 2 columns in each row, so the nested loops visit 3 × 2 = 6 elements.'
		},
		{
			prompt: 'What is printed?',
			code: 'int[][] scores = {{7, 2}, {4, 9}, {3, 5}};\nint total = 0;\nfor (int row = 0; row < scores.length; row++) {\n    total += scores[row][1];\n}\nSystem.out.println(total);',
			options: ['14', '16', '18', '30'],
			answer: 1,
			explanation: 'The code adds the value in column 1 of each row: 2 + 9 + 5 = 16.'
		}
	]
};
