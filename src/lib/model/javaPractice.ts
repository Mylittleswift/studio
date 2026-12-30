export type JavaTopic = 'loop-bounds' | 'array-indexing' | 'accumulation';

export interface JavaPracticeQuestion {
	topic: JavaTopic;
	prompt: string;
	code: string;
	options: string[];
	answer: number;
	explanation: string;
}

export const JAVA_TOPICS: Record<JavaTopic, string> = {
	'loop-bounds': 'Loop boundaries',
	'array-indexing': 'Array indexing',
	accumulation: 'Accumulating values'
};

export const DIAGNOSTIC_QUESTIONS: JavaPracticeQuestion[] = [
	{
		topic: 'loop-bounds',
		prompt: 'What does this code print?',
		code: 'int[] values = {3, 6, 9};\nint count = 0;\nfor (int i = 0; i < values.length; i++) {\n    count++;\n}\nSystem.out.println(count);',
		options: ['2', '3', '4', 'It throws an exception'],
		answer: 1,
		explanation:
			'The valid indexes are 0, 1, and 2. The condition i < values.length stops when i reaches 3, so the loop runs three times.'
	},
	{
		topic: 'loop-bounds',
		prompt: 'Which condition safely visits every element of an array named values?',
		code: '',
		options: [
			'i <= values.length',
			'i < values.length',
			'i < values.length - 1',
			'i starts at 1 and i < values.length'
		],
		answer: 1,
		explanation:
			'An array of length n has indexes 0 through n - 1. Using i < values.length includes the last valid index and stops before index n.'
	},
	{
		topic: 'array-indexing',
		prompt: 'What value is stored in secondScore?',
		code: 'int[] scores = {72, 85, 91};\nint secondScore = scores[1];',
		options: ['72', '85', '91', 'There is no index 1'],
		answer: 1,
		explanation:
			'Java arrays are zero-indexed: scores[0] is 72, scores[1] is 85, and scores[2] is 91.'
	},
	{
		topic: 'array-indexing',
		prompt: 'What does this code print?',
		code: 'int[] nums = {4, 8, 12};\nfor (int i = 0; i < nums.length; i++) {\n    System.out.print(nums[i] + " ");\n}',
		options: ['0 1 2', '4 8 12', '8 12', '4 8'],
		answer: 1,
		explanation:
			'i is the index, and nums[i] is the value at that index. The loop prints each array value, not the indexes.'
	},
	{
		topic: 'accumulation',
		prompt: 'What does this code print?',
		code: 'int[] values = {2, 5, 7};\nint sum = 0;\nfor (int value : values) {\n    sum += value;\n}\nSystem.out.println(sum);',
		options: ['7', '12', '14', '0'],
		answer: 2,
		explanation: 'sum starts at 0 and keeps each previous total: 0 + 2 + 5 + 7 = 14.'
	},
	{
		topic: 'accumulation',
		prompt: 'Why does this print each value instead of a running total?',
		code: 'int[] values = {2, 5, 7};\nfor (int value : values) {\n    int total = 0;\n    total += value;\n    System.out.print(total + " ");\n}',
		options: [
			'The array values are not numbers',
			'total is initialized inside the loop, so it starts over each time',
			'total should start at 1 when adding',
			'The loop skips the first value'
		],
		answer: 1,
		explanation:
			'A running total must be declared before the loop so each iteration adds to the same variable. Here, total resets to 0 each time, so the output is 2 5 7.'
	}
];

export const PRACTICE_QUESTIONS: Record<JavaTopic, JavaPracticeQuestion[]> = {
	'loop-bounds': [
		{
			topic: 'loop-bounds',
			prompt: 'How many times does this loop run?',
			code: 'for (int i = 2; i < 6; i++) {\n    System.out.println(i);\n}',
			options: ['3', '4', '5', '6'],
			answer: 1,
			explanation: 'The loop runs for i = 2, 3, 4, and 5: four iterations.'
		},
		{
			topic: 'loop-bounds',
			prompt: 'What happens when the loop reaches its final iteration?',
			code: 'int[] data = {10, 20, 30};\nfor (int i = 0; i <= data.length; i++) {\n    System.out.println(data[i]);\n}',
			options: [
				'It prints all values and stops normally',
				'It throws an ArrayIndexOutOfBoundsException at index 3',
				'It skips the first value',
				'It runs forever'
			],
			answer: 1,
			explanation:
				'data.length is 3, but the final loop iteration uses index 3. The valid indexes are only 0, 1, and 2.'
		},
		{
			topic: 'loop-bounds',
			prompt: 'Which loop condition visits indexes 0, 1, 2, and 3 of an array with four elements?',
			code: 'for (int i = 0; CONDITION; i++) {\n    use(array[i]);\n}',
			options: [
				'i <= array.length',
				'i < array.length',
				'i < array.length - 1',
				'i > array.length'
			],
			answer: 1,
			explanation:
				'With length 4, i < 4 visits 0 through 3. The condition i <= 4 would try invalid index 4.'
		}
	],
	'array-indexing': [
		{
			topic: 'array-indexing',
			prompt: 'What is the value of nums[0]?',
			code: 'int[] nums = {11, 22, 33};',
			options: ['0', '11', '22', '33'],
			answer: 1,
			explanation: 'Index 0 refers to the first element, which is 11.'
		},
		{
			topic: 'array-indexing',
			prompt: 'What does this code print?',
			code: 'int[] nums = {3, 6, 9};\nfor (int i = 0; i < nums.length; i++) {\n    System.out.print(i + ":" + nums[i] + " ");\n}',
			options: ['0:3 1:6 2:9', '3:0 6:1 9:2', '1:3 2:6 3:9', '3 6 9'],
			answer: 0,
			explanation: 'i is the index (0, 1, 2); nums[i] is the corresponding value (3, 6, 9).'
		},
		{
			topic: 'array-indexing',
			prompt: 'Which expression gets the last value in an array?',
			code: 'int[] values = {5, 10, 15};',
			options: ['values[values.length]', 'values[values.length - 1]', 'values[1]', 'values[0]'],
			answer: 1,
			explanation:
				'The last valid index is one less than the array length, so use values[values.length - 1].'
		}
	],
	accumulation: [
		{
			topic: 'accumulation',
			prompt: 'What is printed?',
			code: 'int[] nums = {1, 4, 6};\nint sum = 0;\nfor (int i = 0; i < nums.length; i++) {\n    sum += nums[i];\n}\nSystem.out.println(sum);',
			options: ['6', '10', '11', '3'],
			answer: 2,
			explanation: 'The running total is 0 + 1 + 4 + 6, which equals 11.'
		},
		{
			topic: 'accumulation',
			prompt: 'What value does largest have after the loop?',
			code: 'int[] nums = {4, 9, 2};\nint largest = nums[0];\nfor (int i = 1; i < nums.length; i++) {\n    if (nums[i] > largest) {\n        largest = nums[i];\n    }\n}',
			options: ['2', '4', '9', '15'],
			answer: 2,
			explanation:
				'largest starts at 4, then changes to 9 when nums[1] is larger. The final value 2 is not larger than 9.'
		},
		{
			topic: 'accumulation',
			prompt: 'What does this code print?',
			code: 'int[] values = {2, 3, 4};\nint product = 1;\nfor (int value : values) {\n    product *= value;\n}\nSystem.out.println(product);',
			options: ['9', '10', '24', '0'],
			answer: 2,
			explanation: 'The running product is 1 × 2 × 3 × 4 = 24. Start at 1 when multiplying.'
		}
	]
};

export const RETEST_QUESTIONS: JavaPracticeQuestion[] = [
	{
		topic: 'loop-bounds',
		prompt: 'How many times does this loop run?',
		code: 'int[] values = {2, 4, 6, 8};\nfor (int i = 1; i < values.length; i++) {\n    System.out.println(values[i]);\n}',
		options: ['2', '3', '4', '5'],
		answer: 1,
		explanation: 'The loop uses i = 1, 2, and 3, so it runs three times.'
	},
	{
		topic: 'array-indexing',
		prompt: 'What does this code print?',
		code: 'int[] data = {7, 14, 21};\nSystem.out.println(data[data.length - 1]);',
		options: ['7', '14', '21', 'It throws an exception'],
		answer: 2,
		explanation: 'The last index is data.length - 1, which is 2, and data[2] is 21.'
	},
	{
		topic: 'accumulation',
		prompt: 'What is the final value of count?',
		code: 'int[] values = {5, 8, 12};\nint count = 0;\nfor (int value : values) {\n    if (value > 6) {\n        count++;\n    }\n}',
		options: ['0', '1', '2', '3'],
		answer: 2,
		explanation: 'The values 8 and 12 are greater than 6, so count is 2.'
	}
];
