import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatSeconds, formatPercent, getChartColor } from "@/lib/wakapi/utils"
import type { WakapiTimeEntry } from "@/lib/wakapi/types"

interface EditorBarProps {
  editors: WakapiTimeEntry[]
  operatingSystems: WakapiTimeEntry[]
}

export function EditorBar({ editors, operatingSystems }: EditorBarProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Editors & OS</CardTitle>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Editors</p>
            {editors.slice(0, 5).map((editor, i) => (
              <div key={editor.name} className="flex items-center gap-2 text-xs">
                <div
                  className="size-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: getChartColor(i) }}
                />
                <span className="flex-1 truncate">{editor.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatSeconds(editor.total_seconds)}
                </span>
                <span className="w-10 text-right text-muted-foreground/60 tabular-nums">
                  {formatPercent(editor.percent)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Operating Systems</p>
            {operatingSystems.slice(0, 5).map((os, i) => (
              <div key={os.name} className="flex items-center gap-2 text-xs">
                <div
                  className="size-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: getChartColor(i + 5) }}
                />
                <span className="flex-1 truncate">{os.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatSeconds(os.total_seconds)}
                </span>
                <span className="w-10 text-right text-muted-foreground/60 tabular-nums">
                  {formatPercent(os.percent)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
