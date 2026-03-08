"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Calculator, Wallet, CalendarDays, Percent, Info, RotateCcw, ChevronRight, CircleCheckBig, CircleAlert, Target } from "lucide-react";

function parseSeries(text: string): number[] {
  const normalized = text
    .split(String.fromCharCode(10))
    .join(",")
    .split(" ")
    .join(",")
    .split("，")
    .join(",")
    .split("%")
    .join("");

  return normalized
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v));
}

function percentileRank(series: number[], current: number): number | null {
  if (!series.length || !Number.isFinite(current)) return null;
  const lower = series.filter((v) => v < current).length;
  return (lower / series.length) * 100;
}

function ivRank(series: number[], current: number): number | null {
  if (!series.length || !Number.isFinite(current)) return null;
  const min = Math.min(...series);
  const max = Math.max(...series);
  if (max === min) return current >= max ? 100 : 0;
  return ((current - min) / (max - min)) * 100;
}

function formatPct(value: number | null, digits = 1) {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toFixed(digits) + "%";
}

function formatUsd(value: number | null, digits = 0) {
  if (value === null || !Number.isFinite(value)) return "—";
  return "USD " + value.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function statusFromIVP(ivp: number | null) {
  if (ivp === null) return { label: "等待输入", tone: "secondary" as const };
  if (ivp > 80) return { label: "满足阈值", tone: "destructive" as const };
  if (ivp >= 60) return { label: "偏高", tone: "default" as const };
  if (ivp >= 20) return { label: "中性", tone: "secondary" as const };
  return { label: "偏低", tone: "outline" as const };
}

function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function BTCIVPBarbellTool() {
  const [currentIV, setCurrentIV] = useState("58");
  const [historyText, setHistoryText] = useState("42,45,47,50,51,53,55,57,60,63,49,52,48,54,56,58,44,46,59,61");
  const [portfolio, setPortfolio] = useState("100000");
  const [yieldWeight, setYieldWeight] = useState("95");
  const [ammoWeight, setAmmoWeight] = useState("5");
  const [singleBetWeight, setSingleBetWeight] = useState("0.25");
  const [btcSpot, setBtcSpot] = useState("90000");
  const [putPremiumUsd, setPutPremiumUsd] = useState("250");
  const [putStrike, setPutStrike] = useState("78000");
  const [daysToExpiry, setDaysToExpiry] = useState("7");
  const [checkSkew, setCheckSkew] = useState(true);
  const [skewOk, setSkewOk] = useState(true);
  const [notes, setNotes] = useState("每周五固定时点记录：BTC现价、下周五7D ATM IV、180D IVP、10Δ Put 权利金、是否有事件风险。");

  const historySeries = useMemo(() => parseSeries(historyText), [historyText]);
  const currentIVNum = Number(currentIV);
  const portfolioNum = Number(portfolio);
  const yieldWeightNum = Number(yieldWeight);
  const ammoWeightNum = Number(ammoWeight);
  const singleBetWeightNum = Number(singleBetWeight);
  const btcSpotNum = Number(btcSpot);
  const putPremiumUsdNum = Number(putPremiumUsd);
  const putStrikeNum = Number(putStrike);
  const daysToExpiryNum = Number(daysToExpiry);

  const ivp = useMemo(() => percentileRank(historySeries, currentIVNum), [historySeries, currentIVNum]);
  const ivr = useMemo(() => ivRank(historySeries, currentIVNum), [historySeries, currentIVNum]);
  const status = statusFromIVP(ivp);

  const yieldCapital = Number.isFinite(portfolioNum) ? (portfolioNum * yieldWeightNum) / 100 : null;
  const ammoCapital = Number.isFinite(portfolioNum) ? (portfolioNum * ammoWeightNum) / 100 : null;
  const singleBetBudget = Number.isFinite(portfolioNum) ? (portfolioNum * singleBetWeightNum) / 100 : null;
  const suggestedContracts = singleBetBudget && putPremiumUsdNum > 0 ? Math.max(Math.floor(singleBetBudget / putPremiumUsdNum), 0) : 0;
  const premiumPctSpot = putPremiumUsdNum > 0 && btcSpotNum > 0 ? (putPremiumUsdNum / btcSpotNum) * 100 : null;
  const otmPct = putStrikeNum > 0 && btcSpotNum > 0 ? ((btcSpotNum - putStrikeNum) / btcSpotNum) * 100 : null;
  const trigger = ivp !== null && ivp > 80 && (!checkSkew || skewOk);

  const resetDemo = () => {
    setCurrentIV("58");
    setHistoryText("42,45,47,50,51,53,55,57,60,63,49,52,48,54,56,58,44,46,59,61");
    setPortfolio("100000");
    setYieldWeight("95");
    setAmmoWeight("5");
    setSingleBetWeight("0.25");
    setBtcSpot("90000");
    setPutPremiumUsd("250");
    setPutStrike("78000");
    setDaysToExpiry("7");
    setCheckSkew(true);
    setSkewOk(true);
    setNotes("每周五固定时点记录：BTC现价、下周五7D ATM IV、180D IVP、10Δ Put 权利金、是否有事件风险。");
  };

  const checklist = [
    { label: "观测对象", value: "BTC 7D ATM IV", desc: "固定每周五同一时点记录。" },
    { label: "IVP", value: formatPct(ivp), desc: "超过 80% 才进入买入观察区。" },
    { label: "到期日", value: String(daysToExpiryNum || 0) + " 天", desc: "对应下周五到期周度 Put。" },
    { label: "单次最大成本", value: formatUsd(singleBetBudget), desc: "默认总权益的 0.25%。" },
    { label: "结论", value: trigger ? "可买入 10Δ Put" : "暂不买入", desc: checkSkew ? "已启用 skew 过滤。" : "仅按 IVP 判断。" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-white to-stone-100 text-slate-900">
      <div className="mx-auto max-w-md px-4 pb-28 pt-4 sm:max-w-lg lg:max-w-5xl lg:px-6 lg:pb-10">
        <div className="space-y-4">
          <div className="rounded-[28px] border border-stone-200 bg-white p-4 shadow-sm lg:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs">iPhone 友好网页</Badge>
                  <Badge variant={status.tone} className="rounded-full px-3 py-1 text-xs">{status.label}</Badge>
                </div>
                <h1 className="text-2xl font-bold tracking-tight lg:text-4xl">BTC 周五 IVP 杠铃工具</h1>
                <p className="mt-2 text-sm leading-6 text-slate-600 lg:max-w-3xl lg:text-base">
                  手机版优先设计。优先看 <strong>BTC 7D ATM IV 的 IVP</strong>，满足阈值后，再执行 <strong>下周五到期 10Δ Put</strong>。
                </p>
              </div>
              <Button variant="outline" size="icon" className="shrink-0 rounded-2xl" onClick={resetDemo}>
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-3xl bg-slate-900 p-4 text-white">
                <div className="text-xs text-slate-300">当前 7D ATM IV</div>
                <div className="mt-1 text-3xl font-semibold">{formatPct(Number.isFinite(currentIVNum) ? currentIVNum : null)}</div>
              </div>
              <div className="rounded-3xl bg-white p-4 ring-1 ring-stone-200">
                <div className="text-xs text-slate-500">IVP</div>
                <div className="mt-1 text-3xl font-semibold">{formatPct(ivp)}</div>
              </div>
              <div className="rounded-3xl bg-white p-4 ring-1 ring-stone-200">
                <div className="text-xs text-slate-500">单次预算</div>
                <div className="mt-1 text-3xl font-semibold">{formatUsd(singleBetBudget)}</div>
              </div>
              <div className={trigger ? "rounded-3xl bg-red-50 p-4 ring-1 ring-red-200" : "rounded-3xl bg-white p-4 ring-1 ring-stone-200"}>
                <div className="text-xs text-slate-500">本周结论</div>
                <div className="mt-1 text-xl font-semibold">{trigger ? "可以买" : "继续等"}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 lg:hidden">
            <Button variant="outline" className="h-12 rounded-2xl" onClick={() => jumpTo("calc")}>IVP</Button>
            <Button variant="outline" className="h-12 rounded-2xl" onClick={() => jumpTo("trade")}>执行</Button>
            <Button variant="outline" className="h-12 rounded-2xl" onClick={() => jumpTo("checklist")}>清单</Button>
          </div>

          <Alert className="rounded-3xl border-stone-200 bg-amber-50">
            <Info className="h-4 w-4" />
            <AlertTitle>推荐口径</AlertTitle>
            <AlertDescription>触发看 ATM，执行买 10Δ。不要直接用 DVOL 代替，也不建议直接盯 10Δ Put 自己的 IVP。</AlertDescription>
          </Alert>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <Card id="calc" className="rounded-[28px] border-stone-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl"><Calculator className="h-5 w-5" /> IVP 计算</CardTitle>
                <CardDescription>适合手机上快速填写当前 IV 和历史样本。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm">当前 7D ATM IV (%)</Label>
                  <Input value={currentIV} onChange={(e) => setCurrentIV(e.target.value)} placeholder="例如 58" className="h-12 rounded-2xl text-base" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">历史 IV 序列 (%)</Label>
                  <Textarea value={historyText} onChange={(e) => setHistoryText(e.target.value)} className="min-h-[180px] rounded-2xl text-base" placeholder="42,45,47,50..." />
                  <p className="text-xs leading-5 text-slate-500">建议使用 180 或 252 个固定时点观测值，逗号分隔最适合手机粘贴。</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">样本数</div>
                    <div className="mt-1 text-2xl font-semibold">{historySeries.length}</div>
                  </div>
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">IV Rank</div>
                    <div className="mt-1 text-2xl font-semibold">{formatPct(ivr)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card id="trade" className="rounded-[28px] border-stone-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl"><Target className="h-5 w-5" /> 下周五执行框</CardTitle>
                <CardDescription>先定预算，再看 10Δ Put 是否值得买。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>总权益 (USD)</Label>
                    <Input value={portfolio} onChange={(e) => setPortfolio(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                  <div className="space-y-2">
                    <Label>单次买 Put 成本 (%)</Label>
                    <Input value={singleBetWeight} onChange={(e) => setSingleBetWeight(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                  <div className="space-y-2">
                    <Label>BTC 现价 (USD)</Label>
                    <Input value={btcSpot} onChange={(e) => setBtcSpot(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                  <div className="space-y-2">
                    <Label>Put 权利金 / 张 (USD)</Label>
                    <Input value={putPremiumUsd} onChange={(e) => setPutPremiumUsd(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                  <div className="space-y-2">
                    <Label>Put 行权价 (USD)</Label>
                    <Input value={putStrike} onChange={(e) => setPutStrike(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                  <div className="space-y-2">
                    <Label>距到期天数</Label>
                    <Input value={daysToExpiry} onChange={(e) => setDaysToExpiry(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">单次预算</div>
                    <div className="mt-1 text-2xl font-semibold">{formatUsd(singleBetBudget)}</div>
                  </div>
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">成本占现货</div>
                    <div className="mt-1 text-2xl font-semibold">{formatPct(premiumPctSpot, 3)}</div>
                  </div>
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">OTM 幅度</div>
                    <div className="mt-1 text-2xl font-semibold">{formatPct(otmPct, 2)}</div>
                  </div>
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">预算内可买</div>
                    <div className="mt-1 text-2xl font-semibold">{suggestedContracts} 张</div>
                  </div>
                </div>

                <div className="rounded-3xl border border-stone-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <Label htmlFor="skewCheck" className="text-sm font-medium">启用 skew 过滤</Label>
                      <p className="mt-1 text-xs leading-5 text-slate-500">更稳健：IVP 超过 80% 且 downside skew 偏强时才买。</p>
                    </div>
                    <Switch id="skewCheck" checked={checkSkew} onCheckedChange={setCheckSkew} />
                  </div>
                </div>

                {checkSkew && (
                  <div className="rounded-3xl border border-stone-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <Label htmlFor="skewOk" className="text-sm font-medium">当前 skew 是否通过</Label>
                        <p className="mt-1 text-xs leading-5 text-slate-500">手工判断：例如 25D RR 偏负，或 10Δ Put IV 和 ATM IV 的比值偏高。</p>
                      </div>
                      <Switch id="skewOk" checked={skewOk} onCheckedChange={setSkewOk} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card id="checklist" className="rounded-[28px] border-stone-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl"><CalendarDays className="h-5 w-5" /> 每周五检查清单</CardTitle>
                <CardDescription>打开 Safari 就能快速按卡片走流程。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {checklist.map((item) => (
                  <div key={item.label} className="rounded-3xl border border-stone-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-500">{item.desc}</p>
                      </div>
                      <Badge variant="secondary" className="rounded-full px-3 py-1">{item.value}</Badge>
                    </div>
                  </div>
                ))}
                <div className="space-y-2 pt-1">
                  <Label>本周备注</Label>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[150px] rounded-2xl text-base" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <Card className={trigger ? "rounded-[28px] border border-red-200 bg-red-50 shadow-sm" : "rounded-[28px] border border-stone-200 bg-white shadow-sm"}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">{trigger ? <CircleCheckBig className="h-5 w-5" /> : <CircleAlert className="h-5 w-5" />}本周信号面板</CardTitle>
                <CardDescription>这是手机打开后最先看的地方。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-3xl bg-white p-4 ring-1 ring-stone-200">
                  <div className="text-xs text-slate-500">执行建议</div>
                  <div className="mt-1 text-2xl font-bold">{trigger ? "买下周五 10Δ Put" : "暂不买入，继续生息"}</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-3xl bg-white p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">IVP</div>
                    <div className="mt-1 text-2xl font-semibold">{formatPct(ivp)}</div>
                  </div>
                  <div className="rounded-3xl bg-white p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">触发线</div>
                    <div className="mt-1 text-2xl font-semibold">80%</div>
                  </div>
                </div>
                <Separator />
                <div className="space-y-3 text-sm leading-6 text-slate-700">
                  <p><strong>资金分层：</strong>{yieldWeight}% 生息，{ammoWeight}% 弹药池。</p>
                  <p><strong>单次上限：</strong>{formatUsd(singleBetBudget)}。</p>
                  <p><strong>执行标的：</strong>下周五到期 10Δ Put。</p>
                </div>
                <div className="rounded-3xl bg-slate-900 p-4 text-white">
                  <div className="text-sm font-medium">手机端三步法</div>
                  <div className="mt-3 space-y-2 text-sm text-slate-200">
                    <div className="flex items-start gap-2"><ChevronRight className="mt-0.5 h-4 w-4" />填当前 7D ATM IV 和历史序列</div>
                    <div className="flex items-start gap-2"><ChevronRight className="mt-0.5 h-4 w-4" />看 IVP 是否超过 80%</div>
                    <div className="flex items-start gap-2"><ChevronRight className="mt-0.5 h-4 w-4" />再填 Put 成本，确认不超预算</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[28px] border-stone-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl"><Wallet className="h-5 w-5" /> 95 / 5 资金层</CardTitle>
                <CardDescription>把生息和暴击拆开做。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">生息仓</div>
                    <div className="mt-1 text-2xl font-semibold">{formatUsd(yieldCapital)}</div>
                  </div>
                  <div className="rounded-3xl bg-stone-50 p-4 ring-1 ring-stone-200">
                    <div className="text-xs text-slate-500">弹药池</div>
                    <div className="mt-1 text-2xl font-semibold">{formatUsd(ammoCapital)}</div>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>生息仓占比 (%)</Label>
                    <Input value={yieldWeight} onChange={(e) => setYieldWeight(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                  <div className="space-y-2">
                    <Label>弹药池占比 (%)</Label>
                    <Input value={ammoWeight} onChange={(e) => setAmmoWeight(e.target.value)} className="h-12 rounded-2xl text-base" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[28px] border-stone-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl"><Percent className="h-5 w-5" /> 实操原则</CardTitle>
                <CardDescription>避免临盘情绪化操作。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-6 text-slate-700">
                <p><strong>1.</strong> 触发指标优先看 7D ATM IVP。</p>
                <p><strong>2.</strong> 不满足条件时，允许整周不交易。</p>
                <p><strong>3.</strong> 真跌时可提前止盈，不必死拿到到期。</p>
                <p><strong>4.</strong> 每次交易后，把资金再平衡回 95/5。</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">本周结论</div>
            <div className="text-sm font-semibold">{trigger ? "可买下周五 10Δ Put" : "暂不买入"}</div>
          </div>
          <Button className="h-11 rounded-2xl px-5" onClick={() => jumpTo(trigger ? "trade" : "calc")}>{trigger ? "去执行" : "去检查"}</Button>
        </div>
      </div>
    </div>
  );
}
