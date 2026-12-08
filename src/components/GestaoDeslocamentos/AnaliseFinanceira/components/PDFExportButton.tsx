import React from 'react';
import { Printer, FileText } from 'lucide-react';
import { RelatorioFinanceiroAgregado, AnaliseFinanceiraDeslocamento } from '../types';
import {
  formatCurrency,
  formatKm,
  formatKmRate,
  formatPercent
} from '../utils/financialFormatters';

interface PDFExportButtonProps {
  relatorio: RelatorioFinanceiroAgregado;
  analises: AnaliseFinanceiraDeslocamento[];
  usuarioNome?: string;
  usuarioCargo?: string;
}

export const PDFExportButton: React.FC<PDFExportButtonProps> = ({
  relatorio,
  analises,
  usuarioNome = 'Consultor / Colaborador',
  usuarioCargo = 'Gestor de Contas / Deslocamentos'
}) => {
  const handleExportPDF = () => {
    const dataEmissao = new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    const horaEmissao = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const isPrejuizo = relatorio.resultadoGeral === 'prejuizo';
    const isLucro = relatorio.resultadoGeral === 'lucro';

    const printHtml = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>Dossiê Executivo de Deslocamentos - ${usuarioNome}</title>
        <style>
          @page {
            size: A4;
            margin: 15mm;
          }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            color: #1a1a1a;
            background: #ffffff;
            margin: 0;
            padding: 0;
            font-size: 11pt;
            line-height: 1.4;
          }
          .page-break {
            page-break-before: always;
          }
          
          /* Cover Page */
          .cover {
            height: 90vh;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            border-left: 6px solid #C9A227;
            padding-left: 30px;
            padding-top: 40px;
          }
          .cover-badge {
            font-family: monospace;
            font-size: 9pt;
            font-weight: bold;
            letter-spacing: 2px;
            color: #C9A227;
            text-transform: uppercase;
          }
          .cover-title {
            font-size: 26pt;
            font-weight: 800;
            color: #0f172a;
            margin: 10px 0 5px 0;
            line-height: 1.2;
          }
          .cover-subtitle {
            font-size: 14pt;
            color: #475569;
            margin-bottom: 20px;
          }
          .cover-meta {
            margin-top: 40px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
          }
          .cover-meta table {
            width: 100%;
            border-collapse: collapse;
          }
          .cover-meta td {
            padding: 6px 0;
            font-size: 10pt;
          }
          .cover-meta td.label {
            color: #64748b;
            font-weight: 600;
            width: 140px;
          }
          
          /* Header & Section Styles */
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 10px;
            margin-bottom: 20px;
          }
          .header-title {
            font-size: 12pt;
            font-weight: 700;
            color: #0f172a;
          }
          .header-sub {
            font-size: 9pt;
            color: #64748b;
            font-family: monospace;
          }
          
          .section-title {
            font-size: 13pt;
            font-weight: 700;
            color: #0f172a;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 5px;
            margin-top: 25px;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          /* KPI Grid */
          .kpi-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            margin-bottom: 20px;
          }
          .kpi-card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 10px;
          }
          .kpi-card.highlight {
            background: #fffbe6;
            border-color: #ffe58f;
          }
          .kpi-card.alert {
            background: #fff1f0;
            border-color: #ffa39e;
          }
          .kpi-label {
            font-size: 8pt;
            text-transform: uppercase;
            color: #64748b;
            font-weight: 700;
            font-family: monospace;
          }
          .kpi-value {
            font-size: 13pt;
            font-weight: 800;
            color: #0f172a;
            margin-top: 4px;
            font-family: monospace;
          }
          .kpi-sub {
            font-size: 8pt;
            color: #94a3b8;
            margin-top: 2px;
          }
          
          /* Tables */
          table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 9pt;
          }
          table.data-table th {
            background: #f1f5f9;
            color: #334155;
            text-align: left;
            padding: 8px;
            font-weight: 700;
            border-bottom: 2px solid #cbd5e1;
          }
          table.data-table td {
            padding: 6px 8px;
            border-bottom: 1px solid #e2e8f0;
          }
          table.data-table tr:nth-child(even) td {
            background: #f8fafc;
          }

          /* Parecer Box */
          .parecer-box {
            background: #f8fafc;
            border-left: 4px solid #C9A227;
            padding: 15px;
            border-radius: 4px;
            margin-top: 15px;
            font-size: 10pt;
            color: #334155;
          }
          
          /* Signature */
          .signatures {
            margin-top: 50px;
            display: flex;
            justify-content: space-between;
          }
          .signature-line {
            width: 45%;
            border-top: 1px solid #94a3b8;
            padding-top: 6px;
            text-align: center;
            font-size: 9pt;
            color: #475569;
          }
        </style>
      </head>
      <body>

        <!-- CAPA DO DOSSIÊ -->
        <div class="cover">
          <div>
            <div class="cover-badge">NEXUS v2.2.4 • AUDITORIA FINANCEIRA</div>
            <div class="cover-title">Dossiê Executivo de Deslocamentos</div>
            <div class="cover-subtitle">Relatório Técnico de Custos Reais, Defasagem e Ressarcimento de Viagens</div>
          </div>

          <div>
            <div class="kpi-grid" style="grid-template-columns: repeat(2, 1fr); gap: 15px;">
              <div class="kpi-card ${isPrejuizo ? 'alert' : ''}">
                <div class="kpi-label">RESULTADO ACUMULADO DO BOLSO</div>
                <div class="kpi-value">${relatorio.saldoAcumulado > 0 ? '+' : ''}${formatCurrency(relatorio.saldoAcumulado)}</div>
                <div class="kpi-sub">${isPrejuizo ? 'Prejuízo direto assumido pelo colaborador' : 'Resultado do período'}</div>
              </div>

              <div class="kpi-card highlight">
                <div class="kpi-label">VALOR IDEAL P/ KM (PONTO 0X0)</div>
                <div class="kpi-value">${formatKmRate(relatorio.valorIdealKmMedio)}</div>
                <div class="kpi-sub">Defasagem atual: ${formatPercent(relatorio.argumentacaoGerencial.defasagemKmPercentual, false)}</div>
              </div>
            </div>

            <div class="cover-meta">
              <table>
                <tr>
                  <td class="label">Colaborador:</td>
                  <td><strong>${usuarioNome}</strong> (${usuarioCargo})</td>
                </tr>
                <tr>
                  <td class="label">Data de Emissão:</td>
                  <td>${dataEmissao} às ${horaEmissao}</td>
                </tr>
                <tr>
                  <td class="label">Total de Viagens:</td>
                  <td>${relatorio.totalViagens} deslocamentos analisados</td>
                </tr>
                <tr>
                  <td class="label">Distância Percorrida:</td>
                  <td>${formatKm(relatorio.totalKmRodados)}</td>
                </tr>
              </table>
            </div>
          </div>
        </div>

        <div class="page-break"></div>

        <!-- PÁGINA 2: RESUMO EXECUTIVO & KPIS -->
        <div class="header">
          <div class="header-title">DOSSIÊ EXECUTIVO DE DESLOCAMENTOS</div>
          <div class="header-sub">Emissão: ${dataEmissao}</div>
        </div>

        <div class="section-title">1. Resumo Executivo Consolidado</div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">DISTÂNCIA TOTAL</div>
            <div class="kpi-value">${formatKm(relatorio.totalKmRodados)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">TOTAL GASTO REAL</div>
            <div class="kpi-value" style="color: #dc2626;">${formatCurrency(relatorio.totalCustoReal)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">TOTAL REEMBOLSADO</div>
            <div class="kpi-value" style="color: #0284c7;">${formatCurrency(relatorio.totalReembolsado)}</div>
          </div>
          <div class="kpi-card ${isPrejuizo ? 'alert' : 'highlight'}">
            <div class="kpi-label">SALDO CONSOLIDADO</div>
            <div class="kpi-value">${relatorio.saldoAcumulado > 0 ? '+' : ''}${formatCurrency(relatorio.saldoAcumulado)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">CUSTO MÉDIO / KM</div>
            <div class="kpi-value">${formatKmRate(relatorio.custoMedioPorKm)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">REEMBOLSO / KM</div>
            <div class="kpi-value">${formatKmRate(relatorio.reembolsoMedioPorKm)}</div>
          </div>
          <div class="kpi-card highlight">
            <div class="kpi-label">VALOR IDEAL / KM</div>
            <div class="kpi-value" style="color: #b45309;">${formatKmRate(relatorio.valorIdealKmMedio)}</div>
          </div>
          <div class="kpi-card ${relatorio.argumentacaoGerencial.defasagemKmPercentual > 0 ? 'alert' : ''}">
            <div class="kpi-label">DEFASAGEM %</div>
            <div class="kpi-value">${formatPercent(relatorio.argumentacaoGerencial.defasagemKmPercentual, false)}</div>
          </div>
        </div>

        <div class="section-title">2. Diagnóstico & Parecer Técnico Gerencial</div>
        <div class="parecer-box">
          <p><strong>Síntese da Auditoria:</strong></p>
          <p>${relatorio.argumentacaoGerencial.resumoTexto}</p>
        </div>

        <div class="section-title">3. Ranking por Cidade Polo</div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Cidade</th>
              <th>Viagens</th>
              <th>Distância KM</th>
              <th>Gasto Real (R$)</th>
              <th>Reembolsado (R$)</th>
              <th>Saldo (R$)</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(relatorio.porCidade)
              .map(
                ([cid, stats]: [string, any]) => `
              <tr>
                <td><strong>${cid}</strong></td>
                <td>${stats.totalViagens}</td>
                <td>${formatKm(stats.totalKm)}</td>
                <td>${formatCurrency(stats.totalGasto)}</td>
                <td>${formatCurrency(stats.totalReembolsado)}</td>
                <td style="color: ${stats.saldo < 0 ? '#dc2626' : '#16a34a'}; font-weight: bold;">
                  ${stats.saldo > 0 ? '+' : ''}${formatCurrency(stats.saldo)}
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="section-title">4. Detalhamento de Deslocamentos</div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Cidade</th>
              <th>Instituição / Turma</th>
              <th>KM</th>
              <th>Gasto Total</th>
              <th>Reembolso</th>
              <th>Saldo</th>
            </tr>
          </thead>
          <tbody>
            ${analises
              .map(
                (a) => `
              <tr>
                <td>${a.data || '-'}</td>
                <td>${a.cidade}</td>
                <td>${a.instituicao || a.comissaoId || '-'}</td>
                <td>${formatKm(a.custoReal.distanciaKmTotal)}</td>
                <td>${formatCurrency(a.custoReal.custoTotalReal)}</td>
                <td>${formatCurrency(a.reembolsoEmpresa.reembolsoTotal)}</td>
                <td style="color: ${a.saldoFinanceiro < 0 ? '#dc2626' : '#16a34a'}; font-weight: bold;">
                  ${a.saldoFinanceiro > 0 ? '+' : ''}${formatCurrency(a.saldoFinanceiro)}
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="signatures">
          <div class="signature-line">
            <strong>${usuarioNome}</strong><br>
            ${usuarioCargo}
          </div>
          <div class="signature-line">
            <strong>Gestão Financeira & Diretoria</strong><br>
            Aprovação / Parecer de Reajuste
          </div>
        </div>

      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  return (
    <button
      onClick={handleExportPDF}
      className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#C9A227] hover:bg-[#b59121] text-xs font-bold text-black transition cursor-pointer shadow-md"
    >
      <Printer className="w-4 h-4" />
      <span>Exportar Dossiê PDF</span>
    </button>
  );
};
