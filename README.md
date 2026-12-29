# memory-form

Track field values, validate edits, and undo or redo changes to a form. The core works independently of React. The hooks keep the same form instance across renders when their inputs stay stable.

## Install

The published alpha reads `window` at import time. If your app uses server-side rendering, import these packages only on the client.

```bash
npm install @seolhun/memory-form@0.1.4-alpha.0
```

For the React examples, add the hooks to a React 16 app. These examples use React and React DOM 16.14.0.

```bash
npm install @seolhun/memory-form-hooks@0.1.4-alpha.0
```

## Core

### Validate a field

Return an empty string for a valid value or a message for an invalid one. Read `hasError` on the field and `error` on its snapshot.

```ts
import { FormValue } from '@seolhun/memory-form';

const score = new FormValue<number>(0, {
  onValidation: value => (value > 10 ? 'Over 10' : ''),
});

score.setValue(11);
console.log(score.value, score.hasError, score.toValue().error); // 11 true 'Over 10'
```

### Undo and redo an edit

Update only the field that changed. `value()` returns the current values and `toValue()` includes validation details for each field.

```ts
import { FormGroup } from '@seolhun/memory-form';

const user = { name: 'seol', age: 20 };
const group = new FormGroup<typeof user>(user, {
  age: { onValidation: value => (value === 20 ? '' : 'Age changed') },
});

group.setValue({ age: 25 });
console.log(group.value().age, group.toValue().age.error); // 25 'Age changed'
group.undo();
console.log(group.value().age); // 20
group.redo();
console.log(group.value().age); // 25
```

In this alpha, `FormGroup.setValue()` skips falsy updates such as `0`, `false`, and `''`.

## React

Call the hooks inside a component. Keep the initial values and validation objects stable so a render preserves the form history. After each edit, copy the new value into React state to refresh the display.

### Show a validation message

```tsx
import * as React from 'react';
import { useFormValue } from '@seolhun/memory-form-hooks';

const rules = { onValidation: (value: number) => (value > 10 ? 'Over 10' : '') };

export function Score() {
  const score = useFormValue<number>(0, rules);
  const [field, setField] = React.useState(score.toValue());

  function changeScore() {
    score.setValue(11);
    setField(score.toValue());
  }

  return (
    <>
      <button type="button" onClick={changeScore}>Set score to 11</button>
      <output>{field.value} {field.error}</output>
    </>
  );
}
```

### Step through form history

Click **Set age to 25**, **Undo**, then **Redo**. The displayed age changes from 20 to 25, back to 20, then to 25 again.

```tsx
import * as React from 'react';
import { useFormGroup } from '@seolhun/memory-form-hooks';

const user = { name: 'seol', age: 20 };

export function AgeHistory() {
  const group = useFormGroup<typeof user>(user);
  const [age, setAge] = React.useState(group.value().age);

  function apply(edit: () => void) {
    edit();
    setAge(group.value().age);
  }

  return (
    <>
      <button type="button" onClick={() => apply(() => group.setValue({ age: 25 }))}>
        Set age to 25
      </button>
      <button type="button" onClick={() => apply(group.undo)}>Undo</button>
      <button type="button" onClick={() => apply(group.redo)}>Redo</button>
      <output>{age}</output>
    </>
  );
}
```

## Repository scripts

Run these commands from the repository root.

```bash
npm ci
npm run bs
npm run build
npm run test
npm run lint
```
