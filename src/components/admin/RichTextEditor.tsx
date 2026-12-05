import { useCallback, useState, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Youtube from '@tiptap/extension-youtube'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import Placeholder from '@tiptap/extension-placeholder'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import CharacterCount from '@tiptap/extension-character-count'
import { uploadBlogImage } from '../../services/blog.service'

interface RichTextEditorProps {
  content: string
  onChange: (html: string) => void
}

const TEXT_COLORS = [
  '#1F1F1F', '#374151', '#6B7280', '#991B1B', '#92400E',
  '#065F46', '#1E40AF', '#5B21B6', '#831843', '#FFFFFF',
]

const HIGHLIGHT_COLORS = [
  '#FEF08A', '#BBF7D0', '#BFDBFE', '#E9D5FF', '#FECDD3',
  '#FED7AA', '#D1D5DB', 'transparent',
]

export function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const [showHtml, setShowHtml] = useState(false)
  const [htmlSource, setHtmlSource] = useState('')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showHighlightPicker, setShowHighlightPicker] = useState(false)
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkNewTab, setLinkNewTab] = useState(true)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: 'text-blue-600 underline cursor-pointer' },
      }),
      Image.configure({ allowBase64: true, HTMLAttributes: { class: 'rounded-lg max-w-full mx-auto' } }),
      Youtube.configure({ HTMLAttributes: { class: 'rounded-lg overflow-hidden mx-auto' }, width: 640, height: 360 }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Placeholder.configure({ placeholder: 'Start writing your blog post...' }),
      Subscript,
      Superscript,
      CharacterCount,
    ],
    content,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML())
    },
  })

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !editor) return
    setUploading(true)
    try {
      const url = await uploadBlogImage(file)
      editor.chain().focus().setImage({ src: url, alt: file.name }).run()
    } catch {
      alert('Image upload failed')
    } finally {
      setUploading(false)
      if (imageInputRef.current) imageInputRef.current.value = ''
    }
  }, [editor])

  const handleImageDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (!file?.type.startsWith('image/') || !editor) return
    setUploading(true)
    try {
      const url = await uploadBlogImage(file)
      editor.chain().focus().setImage({ src: url, alt: file.name }).run()
    } catch {
      alert('Image upload failed')
    } finally {
      setUploading(false)
    }
  }, [editor])

  const addYoutube = useCallback(() => {
    const url = prompt('Enter YouTube URL:')
    if (url && editor) {
      editor.commands.setYoutubeVideo({ src: url })
    }
  }, [editor])

  const addLink = useCallback(() => {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href || ''
    setLinkUrl(previousUrl)
    setLinkNewTab(true)
    setShowLinkInput(true)
  }, [editor])

  const confirmLink = useCallback(() => {
    if (!editor) return
    if (!linkUrl) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({
        href: linkUrl,
        target: linkNewTab ? '_blank' : null,
      }).run()
    }
    setShowLinkInput(false)
    setLinkUrl('')
  }, [editor, linkUrl, linkNewTab])

  const toggleHtml = useCallback(() => {
    if (!editor) return
    if (!showHtml) {
      setHtmlSource(editor.getHTML())
      setShowHtml(true)
    } else {
      editor.commands.setContent(htmlSource)
      onChange(htmlSource)
      setShowHtml(false)
    }
  }, [editor, showHtml, htmlSource, onChange])

  if (!editor) return null

  const chars = editor.storage.characterCount.characters()
  const words = editor.storage.characterCount.words()

  return (
    <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="border-b border-stone-200 bg-stone-50/80">
        {/* Row 1: Text style + Headings */}
        <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-stone-100">
          {/* Headings dropdown */}
          <select
            value={
              editor.isActive('heading', { level: 1 }) ? 'h1' :
              editor.isActive('heading', { level: 2 }) ? 'h2' :
              editor.isActive('heading', { level: 3 }) ? 'h3' :
              editor.isActive('heading', { level: 4 }) ? 'h4' :
              'p'
            }
            onChange={(e) => {
              const val = e.target.value
              if (val === 'p') editor.chain().focus().setParagraph().run()
              else editor.chain().focus().toggleHeading({ level: parseInt(val[1]) as 1|2|3|4|5|6 }).run()
            }}
            className="h-7 rounded-md border border-stone-200 bg-white px-2 text-xs text-stone-700 focus:outline-none focus:ring-1 focus:ring-amber-400"
          >
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
          </select>

          <Divider />

          {/* Bold */}
          <ToolbarBtn
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold"
          >
            <span className="font-bold text-xs">B</span>
          </ToolbarBtn>

          {/* Italic */}
          <ToolbarBtn
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic"
          >
            <span className="italic text-xs">I</span>
          </ToolbarBtn>

          {/* Underline */}
          <ToolbarBtn
            active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Underline"
          >
            <span className="underline text-xs">U</span>
          </ToolbarBtn>

          {/* Strikethrough */}
          <ToolbarBtn
            active={editor.isActive('strike')}
            onClick={() => editor.chain().focus().toggleStrike().run()}
            title="Strikethrough"
          >
            <span className="line-through text-xs">S</span>
          </ToolbarBtn>

          <Divider />

          {/* Text color */}
          <div className="relative">
            <ToolbarBtn
              active={showColorPicker}
              onClick={() => { setShowColorPicker(!showColorPicker); setShowHighlightPicker(false) }}
              title="Text Color"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11 2 5.5 16h2.25l1.12-3h6.25l1.12 3h2.25L13 2h-2zm-1.38 9L12 4.67 14.38 11H9.62z"/>
                <rect x="3" y="18" width="18" height="3" rx="1" fill={editor.getAttributes('textStyle').color || '#1F1F1F'} />
              </svg>
            </ToolbarBtn>
            {showColorPicker && (
              <ColorGrid
                colors={TEXT_COLORS}
                onSelect={(c) => { editor.chain().focus().setColor(c).run(); setShowColorPicker(false) }}
                onClear={() => { editor.chain().focus().unsetColor().run(); setShowColorPicker(false) }}
              />
            )}
          </div>

          {/* Highlight */}
          <div className="relative">
            <ToolbarBtn
              active={showHighlightPicker}
              onClick={() => { setShowHighlightPicker(!showHighlightPicker); setShowColorPicker(false) }}
              title="Highlight"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 2v6M8 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="3" y="12" width="18" height="8" rx="2" fill={editor.isActive('highlight') ? '#FEF08A' : 'transparent'} stroke="currentColor" />
              </svg>
            </ToolbarBtn>
            {showHighlightPicker && (
              <ColorGrid
                colors={HIGHLIGHT_COLORS}
                onSelect={(c) => {
                  if (c === 'transparent') editor.chain().focus().unsetHighlight().run()
                  else editor.chain().focus().toggleHighlight({ color: c }).run()
                  setShowHighlightPicker(false)
                }}
              />
            )}
          </div>

          <Divider />

          {/* Subscript / Superscript */}
          <ToolbarBtn
            active={editor.isActive('subscript')}
            onClick={() => editor.chain().focus().toggleSubscript().run()}
            title="Subscript"
          >
            <span className="text-[10px]">X<sub>2</sub></span>
          </ToolbarBtn>
          <ToolbarBtn
            active={editor.isActive('superscript')}
            onClick={() => editor.chain().focus().toggleSuperscript().run()}
            title="Superscript"
          >
            <span className="text-[10px]">X<sup>2</sup></span>
          </ToolbarBtn>
        </div>

        {/* Row 2: Alignment + Lists + Insert */}
        <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
          {/* Alignment */}
          {(['left', 'center', 'right', 'justify'] as const).map((align) => (
            <ToolbarBtn
              key={align}
              active={editor.isActive({ textAlign: align })}
              onClick={() => editor.chain().focus().setTextAlign(align).run()}
              title={`Align ${align}`}
            >
              <AlignIcon align={align} />
            </ToolbarBtn>
          ))}

          <Divider />

          {/* Lists */}
          <ToolbarBtn
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet List"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
            </svg>
          </ToolbarBtn>
          <ToolbarBtn
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered List"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" d="M10 6h11M10 12h11M10 18h11" />
              <text x="2" y="8" fontSize="7" fill="currentColor" stroke="none" fontWeight="600">1</text>
              <text x="2" y="14" fontSize="7" fill="currentColor" stroke="none" fontWeight="600">2</text>
              <text x="2" y="20" fontSize="7" fill="currentColor" stroke="none" fontWeight="600">3</text>
            </svg>
          </ToolbarBtn>

          <Divider />

          {/* Blockquote */}
          <ToolbarBtn
            active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Quote"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 17h3l2-4V7H5v6h3l-2 4zm8 0h3l2-4V7h-6v6h3l-2 4z" />
            </svg>
          </ToolbarBtn>

          {/* Code Block */}
          <ToolbarBtn
            active={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            title="Code Block"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
            </svg>
          </ToolbarBtn>

          {/* Horizontal Rule */}
          <ToolbarBtn
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            title="Divider"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <line x1="3" y1="12" x2="21" y2="12" />
            </svg>
          </ToolbarBtn>

          <Divider />

          {/* Link */}
          <div className="relative">
            <ToolbarBtn
              active={editor.isActive('link')}
              onClick={addLink}
              title="Link"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
              </svg>
            </ToolbarBtn>
          </div>

          {/* Unlink */}
          {editor.isActive('link') && (
            <ToolbarBtn
              onClick={() => editor.chain().focus().unsetLink().run()}
              title="Remove Link"
            >
              <svg className="h-3.5 w-3.5 text-red-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.181 8.68a4.503 4.503 0 0 1 1.903 6.405M3 3l18 18M10.82 15.32a4.5 4.5 0 0 1-1.903-6.405" />
              </svg>
            </ToolbarBtn>
          )}

          {/* Image */}
          <ToolbarBtn
            onClick={() => imageInputRef.current?.click()}
            title="Upload Image"
          >
            {uploading ? (
              <div className="h-3.5 w-3.5 animate-spin rounded-full border border-amber-500 border-t-transparent" />
            ) : (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
              </svg>
            )}
          </ToolbarBtn>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />

          {/* YouTube */}
          <ToolbarBtn onClick={addYoutube} title="YouTube Video">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0C.488 3.45.029 5.804 0 12c.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0C23.512 20.55 23.971 18.196 24 12c-.029-6.185-.484-8.549-4.385-8.816zM9 16V8l8 3.993L9 16z"/>
            </svg>
          </ToolbarBtn>

          {/* Table */}
          <ToolbarBtn
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            title="Insert Table"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M12 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 0v1.5c0 .621-.504 1.125-1.125 1.125" />
            </svg>
          </ToolbarBtn>

          <Divider />

          {/* Undo / Redo */}
          <ToolbarBtn
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
            </svg>
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3" />
            </svg>
          </ToolbarBtn>

          <Divider />

          {/* HTML toggle */}
          <ToolbarBtn
            active={showHtml}
            onClick={toggleHtml}
            title={showHtml ? 'Visual Editor' : 'HTML Source'}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25" />
            </svg>
          </ToolbarBtn>
        </div>

        {/* Table controls — only show when a table is active */}
        {editor.isActive('table') && (
          <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-t border-stone-100 bg-blue-50/50">
            <span className="text-[10px] font-medium text-stone-500 mr-1">TABLE:</span>
            <ToolbarBtn onClick={() => editor.chain().focus().addColumnBefore().run()} title="Add Column Before">
              <span className="text-[9px] font-medium">+Col←</span>
            </ToolbarBtn>
            <ToolbarBtn onClick={() => editor.chain().focus().addColumnAfter().run()} title="Add Column After">
              <span className="text-[9px] font-medium">+Col→</span>
            </ToolbarBtn>
            <ToolbarBtn onClick={() => editor.chain().focus().deleteColumn().run()} title="Delete Column">
              <span className="text-[9px] font-medium text-red-500">-Col</span>
            </ToolbarBtn>
            <Divider />
            <ToolbarBtn onClick={() => editor.chain().focus().addRowBefore().run()} title="Add Row Before">
              <span className="text-[9px] font-medium">+Row↑</span>
            </ToolbarBtn>
            <ToolbarBtn onClick={() => editor.chain().focus().addRowAfter().run()} title="Add Row After">
              <span className="text-[9px] font-medium">+Row↓</span>
            </ToolbarBtn>
            <ToolbarBtn onClick={() => editor.chain().focus().deleteRow().run()} title="Delete Row">
              <span className="text-[9px] font-medium text-red-500">-Row</span>
            </ToolbarBtn>
            <Divider />
            <ToolbarBtn onClick={() => editor.chain().focus().mergeCells().run()} title="Merge Cells">
              <span className="text-[9px] font-medium">Merge</span>
            </ToolbarBtn>
            <ToolbarBtn onClick={() => editor.chain().focus().splitCell().run()} title="Split Cell">
              <span className="text-[9px] font-medium">Split</span>
            </ToolbarBtn>
            <Divider />
            <ToolbarBtn onClick={() => editor.chain().focus().deleteTable().run()} title="Delete Table">
              <span className="text-[9px] font-medium text-red-500">Delete Table</span>
            </ToolbarBtn>
          </div>
        )}
      </div>

      {/* Link input popup */}
      {showLinkInput && (
        <div className="border-b border-stone-200 bg-amber-50/50 px-3 py-2 flex items-center gap-2">
          <svg className="h-4 w-4 text-stone-400 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
          </svg>
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && confirmLink()}
            placeholder="https://..."
            className="flex-1 bg-transparent text-sm text-stone-700 outline-none placeholder:text-stone-400"
            autoFocus
          />
          <label className="flex items-center gap-1.5 text-[10px] text-stone-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={linkNewTab}
              onChange={(e) => setLinkNewTab(e.target.checked)}
              className="h-3 w-3 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
            />
            New tab
          </label>
          <button
            onClick={confirmLink}
            className="rounded-md bg-amber-600 px-2.5 py-1 text-[10px] font-medium text-white hover:bg-amber-700"
          >
            Apply
          </button>
          <button
            onClick={() => setShowLinkInput(false)}
            className="text-stone-400 hover:text-stone-600"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Editor area */}
      <div
        onDrop={handleImageDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        {showHtml ? (
          <textarea
            value={htmlSource}
            onChange={(e) => setHtmlSource(e.target.value)}
            className="w-full min-h-[400px] p-4 text-xs font-mono text-stone-700 leading-relaxed resize-y outline-none"
            spellCheck={false}
          />
        ) : (
          <EditorContent editor={editor} className="tiptap-editor min-h-[400px] px-4 py-3" />
        )}
      </div>

      {/* Footer: word/char count */}
      <div className="border-t border-stone-100 px-3 py-1.5 flex items-center justify-between text-[10px] text-stone-400">
        <span>{words} words &middot; {chars} characters</span>
        {uploading && <span className="text-amber-600">Uploading image...</span>}
      </div>
    </div>
  )
}

/* ── Helpers ─────────────────────────── */

function ToolbarBtn({
  children,
  active,
  disabled,
  onClick,
  title,
}: {
  children: React.ReactNode
  active?: boolean
  disabled?: boolean
  onClick?: () => void
  title?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 transition-colors ${
        active
          ? 'bg-amber-100 text-amber-700'
          : 'text-stone-600 hover:bg-stone-100 hover:text-stone-800'
      } ${disabled ? 'opacity-30 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  )
}

function Divider() {
  return <div className="mx-0.5 h-5 w-px bg-stone-200" />
}

function ColorGrid({
  colors,
  onSelect,
  onClear,
}: {
  colors: string[]
  onSelect: (color: string) => void
  onClear?: () => void
}) {
  return (
    <div className="absolute top-full left-0 z-50 mt-1 rounded-lg border border-stone-200 bg-white p-2 shadow-lg">
      <div className="grid grid-cols-5 gap-1">
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onSelect(c)}
            className="h-6 w-6 rounded border border-stone-200 transition-transform hover:scale-110"
            style={{ backgroundColor: c === 'transparent' ? undefined : c }}
          >
            {c === 'transparent' && (
              <svg className="h-full w-full text-red-400" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" fill="none">
                <line x1="4" y1="4" x2="20" y2="20" />
              </svg>
            )}
          </button>
        ))}
      </div>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="mt-1.5 w-full rounded-md px-2 py-1 text-[10px] text-stone-500 hover:bg-stone-100"
        >
          Reset
        </button>
      )}
    </div>
  )
}

function AlignIcon({ align }: { align: 'left' | 'center' | 'right' | 'justify' }) {
  const lines = {
    left: [18, 14, 16],
    center: [16, 12, 18],
    right: [18, 14, 16],
    justify: [18, 18, 18],
  }
  const widths = lines[align]
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
      <line x1={align === 'right' ? 24 - widths[0] : align === 'center' ? (24 - widths[0]) / 2 : 3} y1="6" x2={align === 'right' ? 21 : align === 'center' ? (24 + widths[0]) / 2 : 3 + widths[0]} y2="6" />
      <line x1={align === 'right' ? 24 - widths[1] : align === 'center' ? (24 - widths[1]) / 2 : 3} y1="12" x2={align === 'right' ? 21 : align === 'center' ? (24 + widths[1]) / 2 : 3 + widths[1]} y2="12" />
      <line x1={align === 'right' ? 24 - widths[2] : align === 'center' ? (24 - widths[2]) / 2 : 3} y1="18" x2={align === 'right' ? 21 : align === 'center' ? (24 + widths[2]) / 2 : 3 + widths[2]} y2="18" />
    </svg>
  )
}
