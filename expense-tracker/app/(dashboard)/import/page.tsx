import { CsvImporter } from '@/components/import/CsvImporter'
import { PdfImporter } from '@/components/import/PdfImporter'
import { ReceiptScanner } from '@/components/import/ReceiptScanner'
import { getCategories } from '@/lib/actions/categories'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function ImportPage() {
  const categories = await getCategories()
  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">Import Expenses</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">📊 CSV Statement</CardTitle></CardHeader>
          <CardContent><CsvImporter /></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">📄 PDF Statement</CardTitle></CardHeader>
          <CardContent><PdfImporter /></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">🧾 Scan Receipt</CardTitle></CardHeader>
          <CardContent><ReceiptScanner categories={categories} /></CardContent>
        </Card>
      </div>
    </div>
  )
}
