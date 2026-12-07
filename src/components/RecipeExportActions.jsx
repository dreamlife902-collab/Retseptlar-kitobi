import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { slugify } from '../utils/recipeFeatures'

function pdfSafeText(value) {
  return String(value || '')
    .replace(/[‘’ʻʼ]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
}

export default function RecipeExportActions({ recipe, ingredients, servings, disabled = false }) {
  const [exportError, setExportError] = useState('')

  const downloadPdf = async () => {
    if (disabled) return
    try {
      const { jsPDF } = await import('jspdf')
      const document = new jsPDF({ unit: 'mm', format: 'a4' })
      const margin = 18
      const contentWidth = 174
      let cursorY = 22

      const addText = (text, size, bold = false) => {
        document.setFont('helvetica', bold ? 'bold' : 'normal')
        document.setFontSize(size)
        const lines = document.splitTextToSize(pdfSafeText(text), contentWidth)
        const lineHeight = size * 0.42
        if (cursorY + lines.length * lineHeight > 278) {
          document.addPage()
          cursorY = 22
        }
        document.text(lines, margin, cursorY)
        cursorY += lines.length * lineHeight + 4
      }

      addText(recipe.name, 20, true)
      addText(`${recipe.category}  |  ${recipe.time}  |  ${servings} kishilik`, 10)
      cursorY += 3
      addText('MASALLIQLAR', 13, true)
      ingredients.forEach((ingredient) => addText(`- ${ingredient}`, 10))
      cursorY += 3
      addText('TAYYORLANISHI', 13, true)
      recipe.steps.forEach((step, index) => addText(`${index + 1}. ${step}`, 10))

      document.save(`${slugify(recipe.name) || 'retsept'}.pdf`)
      setExportError('')
    } catch {
      setExportError('PDF yaratilmadi. Brauzeringizda yuklab olishga ruxsat borligini tekshiring.')
    }
  }

  const printRecipe = () => {
    if (disabled) return
    setExportError('')
    window.print()
  }

  return (
    <div className="recipe-export-actions">
      <button type="button" onClick={downloadPdf} disabled={disabled}><Download size={15} /> PDF yuklab olish</button>
      <button type="button" onClick={printRecipe} disabled={disabled}><Printer size={15} /> Chop etish</button>
      {exportError && <p className="feature-error" role="alert">{exportError}</p>}
    </div>
  )
}
