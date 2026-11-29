import test from 'node:test';
import assert from 'node:assert/strict';
import { runPythonCode } from './pythonInterpreter';

test('executes Python variables, loops, functions, f-strings, and assertions', () => {
  const res = runPythonCode(`
def yigindi(sonlar):
    jami = 0
    for s in sonlar:
        jami += s
    return jami

natija = yigindi([4, 6, 10])
assert natija == 20
print(f"Jami: {natija}")
`);
  assert.equal(res.ok, true);
  assert.deepEqual(res.output, ['Jami: 20']);
});

test('translates all 9 required Python exceptions into friendly Uzbek errors', () => {
  assert.equal(runPythonCode('if True\n    print(1)').error?.kind, 'SyntaxError');
  assert.equal(runPythonCode('if True:\nprint(1)').error?.kind, 'IndentationError');
  assert.equal(runPythonCode('print(nomalum_ozgaruvchi)').error?.kind, 'NameError');
  assert.equal(runPythonCode('x = "5" + 2').error?.kind, 'TypeError');
  assert.equal(runPythonCode('a = [1, 2]\nprint(a[5])').error?.kind, 'IndexError');
  assert.equal(runPythonCode('d = {"a": 1}\nprint(d["b"])').error?.kind, 'KeyError');
  assert.equal(runPythonCode('x = 10 / 0').error?.kind, 'ZeroDivisionError');
  assert.equal(runPythonCode('x = int("salom")').error?.kind, 'ValueError');
  assert.equal(runPythonCode('def f():\n    f()\nf()').error?.kind, 'RecursionError');
});

test('stops infinite loops via step limit cleanly', () => {
  const res = runPythonCode('while True:\n    pass', { maxSteps: 200 });
  assert.equal(res.ok, false);
  assert.equal(res.error?.kind, 'TimeoutError');
});

test('supports slicing, tuples, sets, try/except, nested print(d.get), pop(0), and swaps', () => {
  const res = runPythonCode(`
arr = [10, 20, 30, 40]
print(arr[1:3])
d = {"ism": "Jasur"}
print(d.get("ism"))
print(d.get("yosh", "yoq"))
print(len(set([1, 2, 1, 3])))
arr[0], arr[1] = arr[1], arr[0]
print(arr.pop(0))
try:
    x = int("abc")
except:
    x = -1
print(x)
`);
  assert.equal(res.ok, true);
  assert.deepEqual(res.output, ['[20, 30]', 'Jasur', 'yoq', '3', '20', '-1']);
});
