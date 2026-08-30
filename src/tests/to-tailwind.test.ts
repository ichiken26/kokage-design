import { describe, expect, it } from 'vitest'

import { toTailwindSnippet } from '../domain/to-tailwind'

describe('toTailwindSnippet', () => {
  it('puts simple type-selector declarations on the element and leaves risk in style', () => {
    const snippet = toTailwindSnippet(
      '<button type="button">Save</button>',
      `:root { --ink: #241c16; }

button {
  padding: 0.85rem 1.35rem;
  color: var(--ink);
  background: transparent;
}

button:hover { color: red; }
`,
    )

    expect(snippet.startsWith('<style>')).toBe(true)
    expect(snippet).toContain(':root')
    expect(snippet).toContain('--ink: #241c16')
    expect(snippet).toContain('button:hover')
    expect(snippet).toContain('color: red')
    expect(snippet).toContain(
      '<button class="p-[0.85rem_1.35rem] text-[var(--ink)] bg-transparent" type="button">Save</button>',
    )
    expect(snippet).not.toContain('hover:')
  })

  it('keeps combinators, keyframes, and url() in style', () => {
    const snippet = toTailwindSnippet(
      '<article><p>Hi</p></article>',
      `@keyframes spin { to { transform: rotate(1turn); } }
article > p { margin: 0; }
p { animation: spin 1s linear infinite; color: #111; }
button { background: url(#mark); }
`,
    )

    expect(snippet).toContain('@keyframes spin')
    expect(snippet).toContain('article > p')
    expect(snippet).toContain('animation: spin 1s linear infinite')
    expect(snippet).toContain('background: url(#mark)')
    expect(snippet).toContain('<p class="text-[#111]">Hi</p>')
    expect(snippet).not.toContain('animation-[')
    expect(snippet).not.toContain('class="m-0"')
  })

  it('applies a single class selector and omits style when nothing is leftover', () => {
    expect(
      toTailwindSnippet(
        '<span class="dot"></span>',
        '.dot { width: 1rem; height: 1rem; }',
      ),
    ).toBe('<span class="dot w-[1rem] h-[1rem]"></span>')
  })

  it('merges utilities into an existing class and maps common keywords', () => {
    expect(
      toTailwindSnippet(
        '<button class="x" type="button">Go</button>',
        'button { padding: 0; width: 100%; border-radius: 999px; }',
      ),
    ).toBe(
      '<button class="x p-0 w-full rounded-full" type="button">Go</button>',
    )
  })

  it('applies comma type selectors and tag.class only to matching elements', () => {
    const snippet = toTailwindSnippet(
      '<h1>Title</h1><p>Body</p><ul><li class="s1">A</li><li>B</li></ul>',
      `h1, p { color: #111; }
li.s1 { opacity: 0.5; }
`,
    )

    expect(snippet).toContain('<h1 class="text-[#111]">Title</h1>')
    expect(snippet).toContain('<p class="text-[#111]">Body</p>')
    expect(snippet).toContain('<li class="s1 opacity-[0.5]">A</li>')
    expect(snippet).toContain('<li>B</li>')
    expect(snippet).not.toContain('<style>')
  })

  it('keeps data urls and quoted semicolons intact in leftover style', () => {
    const snippet = toTailwindSnippet(
      '<button type="button">Save</button>',
      'button { background: url(data:image/png;base64,AA); color: #111; }',
    )

    expect(snippet).toContain('background: url(data:image/png;base64,AA)')
    expect(snippet).toContain(
      '<button class="text-[#111]" type="button">Save</button>',
    )
  })

  it('escapes style closers and keeps amp/angle values out of class', () => {
    const snippet = toTailwindSnippet(
      '<p>Hi</p>',
      `p::before { content: "</style>x"; }
p { color: var(--ink); width: calc(100% & 1rem); }`,
    )

    expect(snippet).toContain('<\\/style')
    expect(snippet).not.toContain('</style>x')
    expect(snippet).toContain('width: calc(100% & 1rem)')
    expect(snippet).toContain('<p class="text-[var(--ink)]">Hi</p>')
    expect(snippet).not.toContain('w-[')
  })
})
