(() => {
  'use strict';

  const STORAGE_THEME_KEY = 'trello_dashboard_theme';
  const STORAGE_STATUS_PREFIX = 'trello_dashboard_status_map_';

  const TRELLO_COLORS = {
    green: '#16a34a',
    green_dark: '#15803d',
    green_light: '#22c55e',
    yellow: '#ca8a04',
    yellow_dark: '#a16207',
    yellow_light: '#eab308',
    orange: '#ea580c',
    orange_dark: '#c2410c',
    orange_light: '#f97316',
    red: '#dc2626',
    red_dark: '#b91c1c',
    red_light: '#ef4444',
    purple: '#7c3aed',
    purple_dark: '#6d28d9',
    purple_light: '#8b5cf6',
    blue: '#2563eb',
    blue_dark: '#1d4ed8',
    blue_light: '#3b82f6',
    sky: '#0284c7',
    sky_dark: '#0369a1',
    sky_light: '#0ea5e9',
    lime: '#65a30d',
    lime_dark: '#4d7c0f',
    lime_light: '#84cc16',
    pink: '#db2777',
    pink_dark: '#be185d',
    pink_light: '#ec4899',
    black: '#334155',
    black_dark: '#1e293b',
    black_light: '#475569'
  };

  const STATUS_META = {
    open: { label: 'Aberto / Fila', badgeClass: 'badge-open', color: '#2563eb' },
    progress: { label: 'Em andamento', badgeClass: 'badge-progress', color: '#d97706' },
    done: { label: 'Concluído', badgeClass: 'badge-done', color: '#059669' }
  };

  const state = {
    rawBoard: null,
    fileName: '',
    boardName: '',
    lists: [],
    statusMap: {},
    cards: [],
    filteredCards: [],
    members: [],
    labels: [],
    filters: {
      search: '',
      period: 'all',
      startDate: '',
      endDate: '',
      listId: 'all',
      memberId: 'all',
      labelId: 'all',
      includeArchived: false
    },
    sort: {
      key: 'createdAt',
      dir: 'desc'
    },
    page: 1,
    pageSize: 10,
    charts: {}
  };

  const els = {};

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheElements();
    initTheme();
    bindEvents();
  }

  function cacheElements() {
    const ids = [
      'fileInput', 'boardMeta', 'btnNewUpload', 'btnConfigStatus', 'btnExportCsv', 'btnPrint',
      'btnThemeToggle', 'themeIconSun', 'themeIconMoon',
      'uploadView', 'dropZone', 'btnSelectFile', 'btnLoadSample', 'uploadError',
      'dashboardView', 'filterSearch', 'filterStartDate', 'filterEndDate', 'filterList',
      'filterMember', 'filterLabel', 'filterIncludeArchived', 'btnClearFilters', 'filterSummary',
      'kpiTotal', 'kpiTotalSub', 'kpiDone', 'kpiDoneSub', 'kpiActive', 'kpiActiveSub',
      'kpiOverdue', 'kpiOverdueSub', 'kpiLeadTime', 'kpiLeadTimeSub', 'kpiChecklist', 'kpiChecklistSub',
      'leadTimeNote', 'chartMonthly', 'chartMembers', 'chartMembersBox', 'chartStatus',
      'chartLabels', 'chartLabelsBox', 'chartSla',
      'tableCountBadge', 'pageSizeSelect', 'ticketsTable', 'ticketsTableBody', 'tableEmpty',
      'paginationInfo', 'btnPrevPage', 'btnNextPage', 'pageIndicator',
      'statusModal', 'btnCloseStatusModal', 'btnCancelStatusModal', 'btnSaveStatusModal',
      'btnAutoDetectStatus', 'statusMappingContainer',
      'cardModal', 'btnCloseCardModal', 'cardModalTitle', 'cardModalStatusBadge',
      'cardModalBody', 'cardModalFooter', 'toast'
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  /* ==================== TEMA ==================== */
  function initTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem(STORAGE_THEME_KEY) || 'dark';
    } catch (_) {
      saved = 'dark';
    }
    applyTheme(saved);
  }

  function applyTheme(theme) {
    const mode = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    els.themeIconSun.classList.toggle('hidden', mode !== 'dark');
    els.themeIconMoon.classList.toggle('hidden', mode === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, mode);
    } catch (_) {
      // ignora erro de armazenamento
    }
    if (state.rawBoard) {
      renderCharts();
    }
  }

  /* ==================== EVENTOS ==================== */
  function bindEvents() {
    els.btnThemeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    els.btnSelectFile.addEventListener('click', (e) => {
      e.stopPropagation();
      els.fileInput.click();
    });

    els.btnNewUpload.addEventListener('click', () => {
      els.fileInput.value = '';
      els.fileInput.click();
    });

    els.fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleFile(file);
    });

    els.dropZone.addEventListener('click', () => els.fileInput.click());
    els.dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        els.fileInput.click();
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      els.dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        els.dropZone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      els.dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        els.dropZone.classList.remove('drag-over');
      });
    });

    els.dropZone.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleFile(file);
    });

    els.btnLoadSample.addEventListener('click', (e) => {
      e.stopPropagation();
      const sample = generateSampleTrelloJson();
      loadBoard(sample, 'dados-exemplo-trello.json');
      showToast('Dados de exemplo carregados com sucesso.');
    });

    els.btnExportCsv.addEventListener('click', exportCsv);
    els.btnPrint.addEventListener('click', () => window.print());

    // Filtros
    els.filterSearch.addEventListener('input', (e) => {
      state.filters.search = e.target.value.trim().toLowerCase();
      state.page = 1;
      applyFilters();
    });

    document.querySelectorAll('.period-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const period = btn.getAttribute('data-period');
        applyPeriodShortcut(period);
      });
    });

    els.filterStartDate.addEventListener('change', (e) => {
      state.filters.startDate = e.target.value;
      state.filters.period = 'custom';
      updatePeriodButtons();
      state.page = 1;
      applyFilters();
    });

    els.filterEndDate.addEventListener('change', (e) => {
      state.filters.endDate = e.target.value;
      state.filters.period = 'custom';
      updatePeriodButtons();
      state.page = 1;
      applyFilters();
    });

    els.filterList.addEventListener('change', (e) => {
      state.filters.listId = e.target.value;
      state.page = 1;
      applyFilters();
    });

    els.filterMember.addEventListener('change', (e) => {
      state.filters.memberId = e.target.value;
      state.page = 1;
      applyFilters();
    });

    els.filterLabel.addEventListener('change', (e) => {
      state.filters.labelId = e.target.value;
      state.page = 1;
      applyFilters();
    });

    els.filterIncludeArchived.addEventListener('change', (e) => {
      state.filters.includeArchived = e.target.checked;
      state.page = 1;
      applyFilters();
    });

    els.btnClearFilters.addEventListener('click', resetFilters);

    // Ordenação da tabela
    els.ticketsTable.querySelectorAll('th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-sort');
        if (state.sort.key === key) {
          state.sort.dir = state.sort.dir === 'asc' ? 'desc' : 'asc';
        } else {
          state.sort.key = key;
          state.sort.dir = key === 'createdAt' || key === 'dueDate' ? 'desc' : 'asc';
        }
        state.page = 1;
        renderTable();
      });
    });

    // Paginação
    els.pageSizeSelect.addEventListener('change', (e) => {
      state.pageSize = Number(e.target.value) || 10;
      state.page = 1;
      renderTable();
    });

    els.btnPrevPage.addEventListener('click', () => {
      if (state.page > 1) {
        state.page -= 1;
        renderTable();
      }
    });

    els.btnNextPage.addEventListener('click', () => {
      const totalPages = Math.max(1, Math.ceil(state.filteredCards.length / state.pageSize));
      if (state.page < totalPages) {
        state.page += 1;
        renderTable();
      }
    });

    // Modal de status
    els.btnConfigStatus.addEventListener('click', openStatusModal);
    els.btnCloseStatusModal.addEventListener('click', closeStatusModal);
    els.btnCancelStatusModal.addEventListener('click', closeStatusModal);
    els.btnAutoDetectStatus.addEventListener('click', () => {
      const detected = {};
      state.lists.forEach((list) => {
        detected[list.id] = detectListStatus(list.name);
      });
      renderStatusMappingRows(detected);
    });
    els.btnSaveStatusModal.addEventListener('click', saveStatusMapping);

    // Modal de chamado
    els.btnCloseCardModal.addEventListener('click', closeCardModal);

    [els.statusModal, els.cardModal].forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.add('hidden');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeStatusModal();
        closeCardModal();
      }
    });
  }

  /* ==================== LEITURA DO ARQUIVO JSON ==================== */
  function handleFile(file) {
    hideUploadError();
    const isJson = file.name.toLowerCase().endsWith('.json') || file.type === 'application/json';
    if (!isJson) {
      showUploadError('Selecione um arquivo com extensão .json exportado do Trello.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.cards) || !Array.isArray(parsed.lists)) {
          throw new Error('Estrutura inválida. O arquivo precisa conter ao menos os campos "cards" e "lists" de um quadro do Trello.');
        }
        loadBoard(parsed, file.name);
        showToast(`Quadro "${state.boardName}" carregado com ${state.cards.length} cartões.`);
      } catch (err) {
        showUploadError(`Não foi possível ler o JSON: ${err.message}`);
      }
    };
    reader.onerror = () => {
      showUploadError('Erro ao ler o arquivo selecionado.');
    };
    reader.readAsText(file, 'UTF-8');
  }

  function showUploadError(msg) {
    els.uploadError.textContent = msg;
    els.uploadError.classList.remove('hidden');
    if (!els.dashboardView.classList.contains('hidden')) {
      showToast(msg);
    }
  }

  function hideUploadError() {
    els.uploadError.textContent = '';
    els.uploadError.classList.add('hidden');
  }

  /* ==================== PROCESSAMENTO DO QUADRO ==================== */
  function loadBoard(board, fileName) {
    state.rawBoard = board;
    state.fileName = fileName;
    state.boardName = board.name || 'Quadro Trello';

    // Mapear listas
    const listMap = new Map();
    (board.lists || []).forEach((l) => {
      listMap.set(l.id, { id: l.id, name: l.name || 'Sem nome', closed: Boolean(l.closed) });
    });

    // Mapear membros
    const memberMap = new Map();
    (board.members || []).forEach((m) => {
      const displayName = m.fullName || m.username || 'Membro';
      memberMap.set(m.id, {
        id: m.id,
        name: displayName,
        username: m.username || '',
        initials: (m.initials || buildInitials(displayName)).toUpperCase()
      });
    });

    // Mapear etiquetas
    const labelMap = new Map();
    (board.labels || []).forEach((lbl) => {
      const name = (lbl.name && lbl.name.trim()) ? lbl.name.trim() : translateColorName(lbl.color);
      labelMap.set(lbl.id, {
        id: lbl.id,
        name,
        color: TRELLO_COLORS[lbl.color] || '#64748b'
      });
    });

    // Mapear checklists por idCard
    const checklistsByCard = new Map();
    (board.checklists || []).forEach((cl) => {
      if (!cl.idCard) return;
      if (!checklistsByCard.has(cl.idCard)) checklistsByCard.set(cl.idCard, []);
      const items = Array.isArray(cl.checkItems) ? cl.checkItems.map((it) => ({
        name: it.name || '',
        complete: it.state === 'complete'
      })) : [];
      checklistsByCard.get(cl.idCard).push({
        name: cl.name || 'Checklist',
        items,
        total: items.length,
        done: items.filter((i) => i.complete).length
      });
    });

    // Mapear histórico de ações por cartão
    const actionsSorted = Array.isArray(board.actions)
      ? [...board.actions].filter((a) => a && a.date).sort((a, b) => new Date(a.date) - new Date(b.date))
      : [];

    const createdByAction = new Map();
    const movementsByCard = new Map();

    actionsSorted.forEach((act) => {
      const cardId = act.data && act.data.card && act.data.card.id;
      if (!cardId) return;
      const actDate = parseDate(act.date);
      if (!actDate) return;

      if (act.type === 'createCard' || act.type === 'copyCard' || act.type === 'moveCardToBoard') {
        if (!createdByAction.has(cardId)) {
          createdByAction.set(cardId, actDate);
        }
      }

      if (act.type === 'updateCard' && act.data && act.data.listAfter) {
        if (!movementsByCard.has(cardId)) movementsByCard.set(cardId, []);
        movementsByCard.get(cardId).push({
          date: actDate,
          fromName: (act.data.listBefore && act.data.listBefore.name) || '—',
          toName: act.data.listAfter.name || '—',
          toId: act.data.listAfter.id || null,
          memberName: (act.memberCreator && (act.memberCreator.fullName || act.memberCreator.username)) || 'Sistema'
        });
      }
    });

    // Garantir que listas referenciadas em cartões existam no mapa
    (board.cards || []).forEach((c) => {
      if (c.idList && !listMap.has(c.idList)) {
        listMap.set(c.idList, { id: c.idList, name: 'Lista desconhecida', closed: false });
      }
    });

    state.lists = Array.from(listMap.values());
    state.statusMap = loadOrDetectStatusMap(state.boardName, state.lists);

    // Processar cartões
    const usedMembers = new Map();
    const usedLabels = new Map();

    state.cards = (board.cards || []).map((c) => {
      const list = listMap.get(c.idList) || { id: c.idList || 'unknown', name: 'Sem lista' };
      const createdAt = createdByAction.get(c.id) || getDateFromObjectId(c.id) || parseDate(c.dateLastActivity) || new Date();
      const lastActivity = parseDate(c.dateLastActivity) || createdAt;
      const dueDate = parseDate(c.due);

      // Membros
      const members = [];
      (c.idMembers || []).forEach((mId) => {
        const member = memberMap.get(mId);
        if (member) {
          members.push(member);
          usedMembers.set(member.id, member);
        }
      });

      // Etiquetas (deduplicadas)
      const labelSeen = new Set();
      const labels = [];
      (c.idLabels || []).forEach((lId) => {
        const lbl = labelMap.get(lId);
        if (lbl && !labelSeen.has(lbl.id)) {
          labelSeen.add(lbl.id);
          labels.push(lbl);
          usedLabels.set(lbl.id, lbl);
        }
      });
      if (Array.isArray(c.labels)) {
        c.labels.forEach((rawLbl) => {
          const lId = rawLbl.id || `${rawLbl.name}_${rawLbl.color}`;
          if (!labelSeen.has(lId)) {
            const lbl = labelMap.get(lId) || {
              id: lId,
              name: (rawLbl.name && rawLbl.name.trim()) ? rawLbl.name.trim() : translateColorName(rawLbl.color),
              color: TRELLO_COLORS[rawLbl.color] || '#64748b'
            };
            labelSeen.add(lId);
            labels.push(lbl);
            usedLabels.set(lbl.id, lbl);
          }
        });
      }

      // Checklists
      let checklists = checklistsByCard.get(c.id) || [];
      if (checklists.length === 0 && Array.isArray(c.checklists) && c.checklists.length > 0) {
        checklists = c.checklists.map((cl) => {
          const items = Array.isArray(cl.checkItems) ? cl.checkItems.map((it) => ({
            name: it.name || '',
            complete: it.state === 'complete'
          })) : [];
          return {
            name: cl.name || 'Checklist',
            items,
            total: items.length,
            done: items.filter((i) => i.complete).length
          };
        });
      }

      let checkTotal = checklists.reduce((acc, cl) => acc + cl.total, 0);
      let checkDone = checklists.reduce((acc, cl) => acc + cl.done, 0);
      if (checkTotal === 0 && c.badges && c.badges.checkItems > 0) {
        checkTotal = c.badges.checkItems;
        checkDone = c.badges.checkItemsChecked || 0;
      }

      return {
        id: c.id,
        name: c.name || '(Sem título)',
        desc: c.desc || '',
        shortUrl: sanitizeUrl(c.shortUrl || c.url),
        closed: Boolean(c.closed),
        listId: list.id,
        listName: list.name,
        members,
        membersText: members.length ? members.map((m) => m.name).join(', ') : 'Sem responsável',
        labels,
        labelsText: labels.length ? labels.map((l) => l.name).join(', ') : 'Sem etiqueta',
        createdAt,
        lastActivity,
        dueDate,
        dueComplete: Boolean(c.dueComplete),
        checklists,
        checkTotal,
        checkDone,
        checklistPct: checkTotal > 0 ? Math.round((checkDone / checkTotal) * 100) : null,
        movements: movementsByCard.get(c.id) || [],
        statusGroup: 'open',
        resolvedAt: null,
        leadTimeHours: null,
        leadTimeSource: 'none'
      };
    });

    state.members = Array.from(usedMembers.values()).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    state.labels = Array.from(usedLabels.values()).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

    recomputeStatuses();
    populateFilterOptions();

    // Exibir dashboard
    els.uploadView.classList.add('hidden');
    els.dashboardView.classList.remove('hidden');
    document.querySelectorAll('.requires-data').forEach((el) => el.classList.remove('hidden'));

    els.boardMeta.textContent = `${state.boardName} • ${state.fileName} • ${state.cards.length} cartões`;

    resetFilters();
  }

  function loadOrDetectStatusMap(boardName, lists) {
    const key = STORAGE_STATUS_PREFIX + boardName.toLowerCase().trim();
    let stored = null;
    try {
      const raw = localStorage.getItem(key);
      if (raw) stored = JSON.parse(raw);
    } catch (_) {
      stored = null;
    }

    const map = {};
    lists.forEach((l) => {
      if (stored && ['open', 'progress', 'done'].includes(stored[l.id])) {
        map[l.id] = stored[l.id];
      } else {
        map[l.id] = detectListStatus(l.name);
      }
    });
    return map;
  }

  function detectListStatus(name) {
    const norm = normalizeText(name);
    if (/(conclu|finaliz|fechad|resolvid|entregue|done|complete|finished|encerrad|arquivad)/.test(norm)) {
      return 'done';
    }
    if (/(andamento|atendimento|execu|fazendo|doing|progresso|analise|revis|validac|teste|aguard|pendente|terceir)/.test(norm)) {
      return 'progress';
    }
    return 'open';
  }

  function recomputeStatuses() {
    state.cards.forEach((card) => {
      const group = state.statusMap[card.listId] || 'open';
      card.statusGroup = group;

      if (group === 'done') {
        const doneMoves = card.movements.filter((mv) => {
          if (mv.toId && state.statusMap[mv.toId] === 'done') return true;
          return detectListStatus(mv.toName) === 'done';
        });

        if (doneMoves.length > 0) {
          const lastDone = doneMoves[doneMoves.length - 1];
          card.resolvedAt = lastDone.date;
          card.leadTimeSource = 'history';
        } else if (card.lastActivity && card.lastActivity >= card.createdAt) {
          card.resolvedAt = card.lastActivity;
          card.leadTimeSource = 'estimated';
        } else {
          card.resolvedAt = card.createdAt;
          card.leadTimeSource = 'estimated';
        }

        const diffHours = (card.resolvedAt.getTime() - card.createdAt.getTime()) / (1000 * 60 * 60);
        card.leadTimeHours = diffHours >= 0 ? diffHours : 0;
      } else {
        card.resolvedAt = null;
        card.leadTimeHours = null;
        card.leadTimeSource = 'none';
      }
    });
  }

  function populateFilterOptions() {
    // Listas
    els.filterList.innerHTML = '<option value="all">Todas as listas</option>';
    state.lists.forEach((l) => {
      const count = state.cards.filter((c) => c.listId === l.id).length;
      if (count > 0 || !l.closed) {
        const opt = document.createElement('option');
        opt.value = l.id;
        opt.textContent = `${l.name} (${count})`;
        els.filterList.appendChild(opt);
      }
    });

    // Membros
    els.filterMember.innerHTML = '<option value="all">Todos os responsáveis</option><option value="__none__">Sem responsável</option>';
    state.members.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.name;
      els.filterMember.appendChild(opt);
    });

    // Etiquetas
    els.filterLabel.innerHTML = '<option value="all">Todas as etiquetas</option><option value="__none__">Sem etiqueta</option>';
    state.labels.forEach((l) => {
      const opt = document.createElement('option');
      opt.value = l.id;
      opt.textContent = l.name;
      els.filterLabel.appendChild(opt);
    });
  }

  /* ==================== FILTROS ==================== */
  function applyPeriodShortcut(period) {
    state.filters.period = period;
    if (period === 'all') {
      state.filters.startDate = '';
      state.filters.endDate = '';
    } else {
      const days = Number(period);
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - days);
      state.filters.startDate = toDateInputValue(start);
      state.filters.endDate = toDateInputValue(end);
    }
    els.filterStartDate.value = state.filters.startDate;
    els.filterEndDate.value = state.filters.endDate;
    updatePeriodButtons();
    state.page = 1;
    applyFilters();
  }

  function updatePeriodButtons() {
    document.querySelectorAll('.period-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-period') === state.filters.period);
    });
  }

  function resetFilters() {
    state.filters = {
      search: '',
      period: 'all',
      startDate: '',
      endDate: '',
      listId: 'all',
      memberId: 'all',
      labelId: 'all',
      includeArchived: false
    };
    els.filterSearch.value = '';
    els.filterStartDate.value = '';
    els.filterEndDate.value = '';
    els.filterList.value = 'all';
    els.filterMember.value = 'all';
    els.filterLabel.value = 'all';
    els.filterIncludeArchived.checked = false;
    updatePeriodButtons();
    state.page = 1;
    applyFilters();
  }

  function applyFilters() {
    const f = state.filters;
    const startObj = f.startDate ? new Date(`${f.startDate}T00:00:00`) : null;
    const endObj = f.endDate ? new Date(`${f.endDate}T23:59:59.999`) : null;

    state.filteredCards = state.cards.filter((card) => {
      if (!f.includeArchived && card.closed) return false;
      if (f.listId !== 'all' && card.listId !== f.listId) return false;

      if (f.memberId === '__none__' && card.members.length > 0) return false;
      if (f.memberId !== 'all' && f.memberId !== '__none__' && !card.members.some((m) => m.id === f.memberId)) {
        return false;
      }

      if (f.labelId === '__none__' && card.labels.length > 0) return false;
      if (f.labelId !== 'all' && f.labelId !== '__none__' && !card.labels.some((l) => l.id === f.labelId)) {
        return false;
      }

      if (startObj && card.createdAt < startObj) return false;
      if (endObj && card.createdAt > endObj) return false;

      if (f.search) {
        const haystack = normalizeText(
          `${card.name} ${card.desc} ${card.listName} ${card.membersText} ${card.labelsText}`
        );
        if (!haystack.includes(normalizeText(f.search))) return false;
      }

      return true;
    });

    const baseTotal = state.filters.includeArchived
      ? state.cards.length
      : state.cards.filter((c) => !c.closed).length;
    els.filterSummary.textContent = `Exibindo ${state.filteredCards.length} de ${baseTotal} chamados`;

    renderKPIs();
    renderCharts();
    renderTable();
  }

  /* ==================== KPIs ==================== */
  function renderKPIs() {
    const cards = state.filteredCards;
    const total = cards.length;
    const doneCards = cards.filter((c) => c.statusGroup === 'done');
    const progressCards = cards.filter((c) => c.statusGroup === 'progress');
    const openCards = cards.filter((c) => c.statusGroup === 'open');
    const archivedCount = cards.filter((c) => c.closed).length;
    const now = new Date();

    const overdueCards = cards.filter((c) => isCardOverdue(c, now));

    // Total
    els.kpiTotal.textContent = formatNumber(total);
    els.kpiTotalSub.textContent = archivedCount > 0
      ? `${total - archivedCount} ativos • ${archivedCount} arquivados`
      : 'Todos os cartões visíveis ativos';

    // Concluídos
    const donePct = total > 0 ? Math.round((doneCards.length / total) * 100) : 0;
    els.kpiDone.textContent = formatNumber(doneCards.length);
    els.kpiDoneSub.textContent = `${donePct}% de conclusão`;

    // Em andamento / abertos
    els.kpiActive.textContent = formatNumber(progressCards.length + openCards.length);
    els.kpiActiveSub.textContent = `${progressCards.length} em andamento • ${openCards.length} abertos`;

    // Atrasados
    const withDueActive = cards.filter((c) => c.statusGroup !== 'done' && c.dueDate).length;
    els.kpiOverdue.textContent = formatNumber(overdueCards.length);
    els.kpiOverdueSub.textContent = withDueActive > 0
      ? `de ${withDueActive} em aberto com prazo`
      : 'Nenhum prazo ativo vencido';

    // Tempo médio de resolução
    const historyCards = doneCards.filter((c) => c.leadTimeSource === 'history' && c.leadTimeHours !== null);
    const estCards = doneCards.filter((c) => c.leadTimeSource === 'estimated' && c.leadTimeHours !== null);
    const leadSource = historyCards.length > 0 ? historyCards : estCards;

    if (leadSource.length > 0) {
      const avgHours = leadSource.reduce((acc, c) => acc + c.leadTimeHours, 0) / leadSource.length;
      els.kpiLeadTime.textContent = formatDuration(avgHours);
      els.kpiLeadTimeSub.textContent = historyCards.length > 0
        ? `Histórico real (${historyCards.length} concluídos)`
        : `Estimado via últ. atividade (${estCards.length})`;
      els.leadTimeNote.textContent = historyCards.length > 0
        ? `Resolução via histórico (${historyCards.length})`
        : 'Resolução estimada (sem histórico completo)';
    } else {
      els.kpiLeadTime.textContent = '—';
      els.kpiLeadTimeSub.textContent = 'Sem chamados concluídos';
      els.leadTimeNote.textContent = 'Baseado em datas do Trello';
    }

    // Taxa de checklists
    const checkTotal = cards.reduce((acc, c) => acc + c.checkTotal, 0);
    const checkDone = cards.reduce((acc, c) => acc + c.checkDone, 0);
    if (checkTotal > 0) {
      const pct = Math.round((checkDone / checkTotal) * 100);
      els.kpiChecklist.textContent = `${pct}%`;
      els.kpiChecklistSub.textContent = `${formatNumber(checkDone)} de ${formatNumber(checkTotal)} itens`;
    } else {
      els.kpiChecklist.textContent = '—';
      els.kpiChecklistSub.textContent = 'Sem checklists nos cartões';
    }
  }

  /* ==================== GRÁFICOS ==================== */
  function getThemePalette() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      text: dark ? '#cbd5e1' : '#334155',
      muted: dark ? '#94a3b8' : '#64748b',
      grid: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)',
      surface: dark ? '#111827' : '#ffffff'
    };
  }

  function destroyChart(name) {
    if (state.charts[name]) {
      state.charts[name].destroy();
      state.charts[name] = null;
    }
  }

  function renderCharts() {
    if (typeof Chart === 'undefined') {
      return;
    }

    const pal = getThemePalette();
    Chart.defaults.font.family = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    Chart.defaults.color = pal.text;

    renderMonthlyChart(pal);
    renderMembersChart(pal);
    renderStatusChart(pal);
    renderLabelsChart(pal);
    renderSlaChart(pal);
  }

  function renderMonthlyChart(pal) {
    destroyChart('monthly');
    const opened = {};
    const closed = {};

    state.filteredCards.forEach((c) => {
      const mkOpen = toMonthKey(c.createdAt);
      opened[mkOpen] = (opened[mkOpen] || 0) + 1;

      if (c.statusGroup === 'done' && c.resolvedAt) {
        const mkDone = toMonthKey(c.resolvedAt);
        closed[mkDone] = (closed[mkDone] || 0) + 1;
      }
    });

    const allKeys = Array.from(new Set([...Object.keys(opened), ...Object.keys(closed)])).sort();
    let keys = [];
    if (allKeys.length > 0) {
      keys = fillMonthRange(allKeys[0], allKeys[allKeys.length - 1]);
      if (keys.length > 24) keys = keys.slice(-24);
    }

    const labels = keys.map(formatMonthLabel);
    const dataOpened = keys.map((k) => opened[k] || 0);
    const dataClosed = keys.map((k) => closed[k] || 0);
    let balance = 0;
    const dataBalance = keys.map((_, i) => {
      balance += dataOpened[i] - dataClosed[i];
      return balance;
    });

    state.charts.monthly = new Chart(els.chartMonthly, {
      data: {
        labels,
        datasets: [
          {
            type: 'bar',
            label: 'Abertos',
            data: dataOpened,
            backgroundColor: '#3b82f6',
            borderRadius: 6,
            maxBarThickness: 34,
            yAxisID: 'y'
          },
          {
            type: 'bar',
            label: 'Concluídos',
            data: dataClosed,
            backgroundColor: '#10b981',
            borderRadius: 6,
            maxBarThickness: 34,
            yAxisID: 'y'
          },
          {
            type: 'line',
            label: 'Saldo acumulado',
            data: dataBalance,
            borderColor: '#f59e0b',
            backgroundColor: '#f59e0b',
            borderWidth: 2.5,
            pointRadius: 3.5,
            tension: 0.3,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 8 } }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            ticks: { precision: 0 },
            grid: { color: pal.grid },
            title: { display: true, text: 'Chamados', color: pal.muted, font: { size: 11 } }
          },
          y1: {
            position: 'right',
            ticks: { precision: 0 },
            grid: { drawOnChartArea: false },
            title: { display: true, text: 'Saldo', color: pal.muted, font: { size: 11 } }
          }
        }
      }
    });
  }

  function renderMembersChart(pal) {
    destroyChart('members');
    const bucket = new Map();

    state.filteredCards.forEach((c) => {
      const assignees = c.members.length ? c.members.map((m) => m.name) : ['Sem responsável'];
      assignees.forEach((name) => {
        if (!bucket.has(name)) {
          bucket.set(name, { open: 0, progress: 0, done: 0, total: 0 });
        }
        const entry = bucket.get(name);
        entry[c.statusGroup] += 1;
        entry.total += 1;
      });
    });

    const rows = Array.from(bucket.entries())
      .sort((a, b) => b[1].total - a[1].total)
      .slice(0, 20);

    els.chartMembersBox.style.height = `${Math.max(270, rows.length * 36 + 70)}px`;

    state.charts.members = new Chart(els.chartMembers, {
      type: 'bar',
      data: {
        labels: rows.map((r) => r[0]),
        datasets: [
          { label: 'Concluídos', data: rows.map((r) => r[1].done), backgroundColor: '#10b981', borderRadius: 4 },
          { label: 'Em andamento', data: rows.map((r) => r[1].progress), backgroundColor: '#f59e0b', borderRadius: 4 },
          { label: 'Abertos', data: rows.map((r) => r[1].open), backgroundColor: '#3b82f6', borderRadius: 4 }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 8 } }
        },
        scales: {
          x: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, grid: { color: pal.grid } },
          y: { stacked: true, grid: { display: false } }
        }
      }
    });
  }

  function renderStatusChart(pal) {
    destroyChart('status');
    const counts = new Map();
    state.filteredCards.forEach((c) => {
      counts.set(c.listName, (counts.get(c.listName) || 0) + 1);
    });

    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    const colors = ['#2563eb', '#f59e0b', '#10b981', '#8b5cf6', '#0ea5e9', '#ec4899', '#14b8a6', '#64748b'];

    state.charts.status = new Chart(els.chartStatus, {
      type: 'doughnut',
      data: {
        labels: entries.map((e) => e[0]),
        datasets: [{
          data: entries.map((e) => e[1]),
          backgroundColor: entries.map((_, i) => colors[i % colors.length]),
          borderColor: pal.surface,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '58%',
        plugins: {
          legend: { position: 'right', labels: { usePointStyle: true, boxWidth: 10 } },
          tooltip: {
            callbacks: {
              label(ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0) || 1;
                const val = ctx.parsed;
                const pct = Math.round((val / total) * 100);
                return ` ${ctx.label}: ${val} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  function renderLabelsChart(pal) {
    destroyChart('labels');
    const bucket = new Map();

    state.filteredCards.forEach((c) => {
      if (c.labels.length === 0) {
        const key = 'Sem etiqueta';
        const cur = bucket.get(key) || { count: 0, color: '#94a3b8' };
        cur.count += 1;
        bucket.set(key, cur);
      } else {
        c.labels.forEach((lbl) => {
          const cur = bucket.get(lbl.name) || { count: 0, color: lbl.color };
          cur.count += 1;
          bucket.set(lbl.name, cur);
        });
      }
    });

    const rows = Array.from(bucket.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 20);

    els.chartLabelsBox.style.height = `${Math.max(270, rows.length * 34 + 60)}px`;

    state.charts.labels = new Chart(els.chartLabels, {
      type: 'bar',
      data: {
        labels: rows.map((r) => r[0]),
        datasets: [{
          label: 'Chamados',
          data: rows.map((r) => r[1].count),
          backgroundColor: rows.map((r) => r[1].color),
          borderRadius: 6,
          maxBarThickness: 28
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: pal.grid } },
          y: { grid: { display: false } }
        }
      }
    });
  }

  function renderSlaChart(pal) {
    destroyChart('sla');
    const now = new Date();
    const counts = {
      doneOnTime: 0,
      doneLate: 0,
      openOnTime: 0,
      overdue: 0,
      noDue: 0
    };

    state.filteredCards.forEach((c) => {
      if (!c.dueDate) {
        counts.noDue += 1;
      } else if (c.statusGroup === 'done') {
        if (c.resolvedAt && c.resolvedAt > c.dueDate) {
          counts.doneLate += 1;
        } else {
          counts.doneOnTime += 1;
        }
      } else if (isCardOverdue(c, now)) {
        counts.overdue += 1;
      } else {
        counts.openOnTime += 1;
      }
    });

    state.charts.sla = new Chart(els.chartSla, {
      type: 'bar',
      data: {
        labels: [
          'Concluído no prazo',
          'Concluído c/ atraso',
          'Em aberto no prazo',
          'Atrasado',
          'Sem prazo'
        ],
        datasets: [{
          label: 'Chamados',
          data: [
            counts.doneOnTime,
            counts.doneLate,
            counts.openOnTime,
            counts.overdue,
            counts.noDue
          ],
          backgroundColor: ['#10b981', '#f97316', '#3b82f6', '#e11d48', '#94a3b8'],
          borderRadius: 6,
          maxBarThickness: 44
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: pal.grid } }
        }
      }
    });
  }

  /* ==================== TABELA ==================== */
  function renderTable() {
    const sorted = getSortedCards();
    const total = sorted.length;
    els.tableCountBadge.textContent = formatNumber(total);

    // Atualizar indicadores de ordenação
    els.ticketsTable.querySelectorAll('th.sortable').forEach((th) => {
      const key = th.getAttribute('data-sort');
      const ind = th.querySelector('.sort-indicator');
      ind.textContent = key === state.sort.key ? (state.sort.dir === 'asc' ? '▲' : '▼') : '';
    });

    if (total === 0) {
      els.ticketsTableBody.innerHTML = '';
      els.tableEmpty.classList.remove('hidden');
      els.paginationInfo.textContent = '0 resultados';
      els.pageIndicator.textContent = '1 / 1';
      els.btnPrevPage.disabled = true;
      els.btnNextPage.disabled = true;
      return;
    }

    els.tableEmpty.classList.add('hidden');
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * state.pageSize;
    const pageRows = sorted.slice(startIdx, startIdx + state.pageSize);
    const now = new Date();

    els.ticketsTableBody.innerHTML = pageRows.map((c) => {
      const statusMeta = STATUS_META[c.statusGroup] || STATUS_META.open;
      const overdue = isCardOverdue(c, now);

      const membersHtml = c.members.length
        ? `<div class="avatar-group">${c.members.slice(0, 2).map((m) => `
            <span class="member-chip">
              <span class="avatar" title="${escapeHtml(m.name)}">${escapeHtml(m.initials)}</span>
              <span>${escapeHtml(m.name.split(' ')[0])}</span>
            </span>
          `).join('')}${c.members.length > 2 ? `<span class="badge badge-neutral">+${c.members.length - 2}</span>` : ''}</div>`
        : '<span class="ticket-sub">Não atribuído</span>';

      const labelsHtml = c.labels.length
        ? `<div class="label-stack">${c.labels.slice(0, 3).map((l) =>
            `<span class="label-pill" style="background:${escapeHtml(l.color)}">${escapeHtml(l.name)}</span>`
          ).join('')}${c.labels.length > 3 ? `<span class="badge badge-neutral">+${c.labels.length - 3}</span>` : ''}</div>`
        : '<span class="ticket-sub">—</span>';

      let dueHtml = '<span class="ticket-sub">—</span>';
      if (c.dueDate) {
        const cls = overdue ? 'due-overdue' : (c.statusGroup === 'done' || c.dueComplete ? 'due-done' : '');
        dueHtml = `<span class="${cls}">${formatDate(c.dueDate)}</span>`;
      }

      const checkHtml = c.checkTotal > 0
        ? `<div class="mini-progress">
            <div class="mini-bar"><span style="width:${c.checklistPct}%"></span></div>
            <span>${c.checkDone}/${c.checkTotal}</span>
          </div>`
        : '<span class="ticket-sub">—</span>';

      const statusBadge = overdue
        ? '<span class="badge badge-overdue">Atrasado</span>'
        : `<span class="badge ${statusMeta.badgeClass}">${statusMeta.label}</span>`;

      const archivedTag = c.closed ? ' <span class="badge badge-archived">Arquivado</span>' : '';

      return `
        <tr data-card-id="${escapeHtml(c.id)}">
          <td>
            <span class="ticket-title" title="${escapeHtml(c.name)}">${escapeHtml(c.name)}</span>
            ${archivedTag}
          </td>
          <td>${escapeHtml(c.listName)}</td>
          <td>${membersHtml}</td>
          <td>${labelsHtml}</td>
          <td>${formatDate(c.createdAt)}</td>
          <td>${dueHtml}</td>
          <td>${checkHtml}</td>
          <td>${statusBadge}</td>
        </tr>
      `;
    }).join('');

    els.ticketsTableBody.querySelectorAll('tr[data-card-id]').forEach((tr) => {
      tr.addEventListener('click', () => {
        const card = state.cards.find((c) => c.id === tr.getAttribute('data-card-id'));
        if (card) openCardModal(card);
      });
    });

    const endIdx = Math.min(total, startIdx + pageRows.length);
    els.paginationInfo.textContent = `Mostrando ${startIdx + 1}–${endIdx} de ${total} chamados`;
    els.pageIndicator.textContent = `${state.page} / ${totalPages}`;
    els.btnPrevPage.disabled = state.page <= 1;
    els.btnNextPage.disabled = state.page >= totalPages;
  }

  function getSortedCards() {
    const { key, dir } = state.sort;
    const mult = dir === 'asc' ? 1 : -1;
    const orderStatus = { open: 1, progress: 2, done: 3 };

    return [...state.filteredCards].sort((a, b) => {
      if (key === 'createdAt' || key === 'dueDate') {
        const da = a[key] ? a[key].getTime() : null;
        const db = b[key] ? b[key].getTime() : null;
        if (da === null && db === null) return 0;
        if (da === null) return 1;
        if (db === null) return -1;
        return (da - db) * mult;
      }
      if (key === 'checklistPct') {
        const ca = a.checklistPct ?? -1;
        const cb = b.checklistPct ?? -1;
        return (ca - cb) * mult;
      }
      if (key === 'statusGroup') {
        return ((orderStatus[a.statusGroup] || 0) - (orderStatus[b.statusGroup] || 0)) * mult;
      }
      return String(a[key] || '').localeCompare(String(b[key] || ''), 'pt-BR') * mult;
    });
  }

  /* ==================== MODAL CONFIGURAÇÃO DE STATUS ==================== */
  function openStatusModal() {
    renderStatusMappingRows(state.statusMap);
    els.statusModal.classList.remove('hidden');
  }

  function closeStatusModal() {
    els.statusModal.classList.add('hidden');
  }

  function renderStatusMappingRows(currentMap) {
    const visibleLists = state.lists.filter((l) => !l.closed || state.cards.some((c) => c.listId === l.id));
    els.statusMappingContainer.innerHTML = visibleLists.map((l) => {
      const count = state.cards.filter((c) => c.listId === l.id).length;
      const val = currentMap[l.id] || 'open';
      return `
        <div class="status-map-row">
          <div class="status-map-info">
            <strong>${escapeHtml(l.name)}</strong>
            <span>${count} cartões nesta lista</span>
          </div>
          <select data-list-id="${escapeHtml(l.id)}">
            <option value="open" ${val === 'open' ? 'selected' : ''}>Aberto / Fila</option>
            <option value="progress" ${val === 'progress' ? 'selected' : ''}>Em andamento</option>
            <option value="done" ${val === 'done' ? 'selected' : ''}>Concluído</option>
          </select>
        </div>
      `;
    }).join('');
  }

  function saveStatusMapping() {
    const newMap = { ...state.statusMap };
    els.statusMappingContainer.querySelectorAll('select[data-list-id]').forEach((sel) => {
      newMap[sel.getAttribute('data-list-id')] = sel.value;
    });
    state.statusMap = newMap;

    try {
      localStorage.setItem(STORAGE_STATUS_PREFIX + state.boardName.toLowerCase().trim(), JSON.stringify(newMap));
    } catch (_) {
      // ignora erro de armazenamento
    }

    recomputeStatuses();
    closeStatusModal();
    applyFilters();
    showToast('Configuração de status aplicada.');
  }

  /* ==================== MODAL DETALHES DO CHAMADO ==================== */
  function openCardModal(card) {
    const meta = STATUS_META[card.statusGroup] || STATUS_META.open;
    const overdue = isCardOverdue(card, new Date());

    els.cardModalStatusBadge.innerHTML = overdue
      ? '<span class="badge badge-overdue">Atrasado</span>'
      : `<span class="badge ${meta.badgeClass}">${meta.label}</span>` +
        (card.closed ? ' <span class="badge badge-archived">Arquivado</span>' : '');

    els.cardModalTitle.textContent = card.name;

    const leadInfo = card.statusGroup === 'done' && card.leadTimeHours !== null
      ? `${formatDuration(card.leadTimeHours)} (${card.leadTimeSource === 'history' ? 'histórico' : 'estimado'})`
      : '—';

    const membersHtml = card.members.length
      ? card.members.map((m) => `<span class="member-chip"><span class="avatar">${escapeHtml(m.initials)}</span>${escapeHtml(m.name)}</span>`).join(' ')
      : 'Sem responsável';

    const labelsHtml = card.labels.length
      ? `<div class="label-stack">${card.labels.map((l) => `<span class="label-pill" style="background:${escapeHtml(l.color)}">${escapeHtml(l.name)}</span>`).join('')}</div>`
      : 'Sem etiqueta';

    const descHtml = card.desc.trim()
      ? `<div class="detail-section"><h4>Descrição</h4><p class="detail-desc">${escapeHtml(card.desc)}</p></div>`
      : '';

    const checklistsHtml = card.checklists.length
      ? `<div class="detail-section">
          <h4>Checklists (${card.checkDone}/${card.checkTotal})</h4>
          ${card.checklists.map((cl) => {
            const pct = cl.total > 0 ? Math.round((cl.done / cl.total) * 100) : 0;
            return `
              <div class="checklist-box">
                <div class="checklist-head">
                  <span>${escapeHtml(cl.name)}</span>
                  <span>${cl.done}/${cl.total} (${pct}%)</span>
                </div>
                <div class="mini-bar"><span style="width:${pct}%"></span></div>
                <ul class="checklist-items">
                  ${cl.items.map((it) => `
                    <li class="${it.complete ? 'done' : ''}">
                      <span>${it.complete ? '☑' : '☐'}</span>
                      <span>${escapeHtml(it.name)}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>
            `;
          }).join('')}
        </div>`
      : '';

    const movementsHtml = card.movements.length
      ? `<div class="detail-section">
          <h4>Histórico de Movimentações</h4>
          <ul class="timeline">
            ${card.movements.slice(-8).reverse().map((mv) => `
              <li>
                <strong>${escapeHtml(mv.fromName)}</strong> → <strong>${escapeHtml(mv.toName)}</strong>
                <small>${formatDateTime(mv.date)} • por ${escapeHtml(mv.memberName)}</small>
              </li>
            `).join('')}
          </ul>
        </div>`
      : '';

    els.cardModalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-item"><span class="detail-label">Lista atual</span><strong>${escapeHtml(card.listName)}</strong></div>
        <div class="detail-item"><span class="detail-label">Criado em</span><strong>${formatDateTime(card.createdAt)}</strong></div>
        <div class="detail-item"><span class="detail-label">Prazo</span><strong>${card.dueDate ? formatDate(card.dueDate) : 'Sem prazo'}</strong></div>
        <div class="detail-item"><span class="detail-label">Tempo de resolução</span><strong>${escapeHtml(leadInfo)}</strong></div>
        <div class="detail-item"><span class="detail-label">Responsáveis</span><div class="avatar-group">${membersHtml}</div></div>
        <div class="detail-item"><span class="detail-label">Etiquetas</span>${labelsHtml}</div>
      </div>
      ${descHtml}
      ${checklistsHtml}
      ${movementsHtml}
    `;

    els.cardModalFooter.innerHTML = `
      <div>
        ${card.shortUrl
          ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(card.shortUrl)}" target="_blank" rel="noopener noreferrer">Abrir no Trello</a>`
          : ''}
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="btnCloseCardModalFooter">Fechar</button>
    `;

    const footerClose = document.getElementById('btnCloseCardModalFooter');
    if (footerClose) footerClose.addEventListener('click', closeCardModal);

    els.cardModal.classList.remove('hidden');
  }

  function closeCardModal() {
    els.cardModal.classList.add('hidden');
  }

  /* ==================== EXPORTAÇÃO CSV ==================== */
  function exportCsv() {
    if (!state.filteredCards.length) {
      showToast('Não há chamados filtrados para exportar.');
      return;
    }

    const headers = [
      'Título',
      'Lista',
      'Situação',
      'Arquivado',
      'Responsáveis',
      'Etiquetas',
      'Criado em',
      'Prazo',
      'Concluído em',
      'Tempo Resolução (h)',
      'Checklist Concluído',
      'Checklist Total',
      'Link Trello'
    ];

    const rows = getSortedCards().map((c) => [
      csvText(c.name),
      csvText(c.listName),
      csvText(STATUS_META[c.statusGroup]?.label || c.statusGroup),
      c.closed ? 'Sim' : 'Não',
      csvText(c.membersText),
      csvText(c.labelsText),
      formatDate(c.createdAt),
      c.dueDate ? formatDate(c.dueDate) : '',
      c.resolvedAt ? formatDate(c.resolvedAt) : '',
      c.leadTimeHours !== null ? c.leadTimeHours.toFixed(1).replace('.', ',') : '',
      c.checkDone,
      c.checkTotal,
      c.shortUrl || ''
    ]);

    const csv = '\uFEFF' + [headers.map(csvCell).join(';'), ...rows.map((r) => r.map(csvCell).join(';'))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-trello-${toDateInputValue(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Arquivo CSV exportado com sucesso.');
  }

  /* ==================== DADOS DE EXEMPLO ==================== */
  function generateSampleTrelloJson() {
    const now = new Date();
    const lists = [
      { id: 'list_open', name: 'Triagem / Entrada', closed: false },
      { id: 'list_wait', name: 'Aguardando Peça / Terceiro', closed: false },
      { id: 'list_prog', name: 'Em Atendimento', closed: false },
      { id: 'list_val', name: 'Em Validação', closed: false },
      { id: 'list_done', name: 'Concluído', closed: false }
    ];

    const members = [
      { id: 'm1', fullName: 'Lucas Martins', username: 'lucasmartins', initials: 'LM' },
      { id: 'm2', fullName: 'Mariana Souza', username: 'marianasouza', initials: 'MS' },
      { id: 'm3', fullName: 'Gabriel Oliveira', username: 'gabrieloliveira', initials: 'GO' },
      { id: 'm4', fullName: 'Fernanda Costa', username: 'fernandacosta', initials: 'FC' },
      { id: 'm5', fullName: 'Rafael Lima', username: 'rafaellima', initials: 'RL' },
      { id: 'm6', fullName: 'Camila Rocha', username: 'camilarocha', initials: 'CR' }
    ];

    const labels = [
      { id: 'l1', name: 'Urgente', color: 'red' },
      { id: 'l2', name: 'TI / Rede', color: 'blue' },
      { id: 'l3', name: 'Elétrica', color: 'yellow' },
      { id: 'l4', name: 'Audiovisual', color: 'purple' },
      { id: 'l5', name: 'Preventiva', color: 'green' },
      { id: 'l6', name: 'Infraestrutura', color: 'sky' },
      { id: 'l7', name: 'Alta Prioridade', color: 'orange' }
    ];

    const titles = [
      'Falha de sinal HDMI no projetor principal',
      'Troca de fonte 12V na faixa de iluminação',
      'Instabilidade na rede Wi-Fi do mezanino',
      'Atualização de firmware no switch central',
      'Ajuste de equalização no mixer digital',
      'Substituição de disjuntor no quadro QG-02',
      'Revisão preventiva do sistema de som ambiente',
      'Configuração de reserva de IP para impressora',
      'Verificação de nobreak na sala técnica',
      'Troca de cabo de rede Cat6 com mau contato',
      'Calibração de painel LED após reinicialização',
      'Manutenção em fechadura eletromagnética',
      'Inspeção de aterramento no rack de servidores',
      'Erro de sincronia em tela de sinalização digital',
      'Substituição de bateria em controle remoto de palco',
      'Limpeza e revisão térmica do servidor de vídeo',
      'Criação de VLAN separada para visitantes',
      'Revisão de refletores e cabos DMX'
    ];

    const checklistsPool = [
      ['Diagnosticar causa raiz', 'Executar reparo / troca', 'Validar funcionamento', 'Registrar evidência'],
      ['Conferir alimentação elétrica', 'Testar continuidade', 'Atualizar etiqueta do circuito'],
      ['Backup da configuração', 'Aplicar atualização', 'Testar estabilidade por 24h']
    ];

    const cards = [];
    const checklists = [];
    const actions = [];

    // Seed pseudo-aleatória consistente
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const totalCards = 76;
    for (let i = 0; i < totalCards; i++) {
      const daysAgo = Math.floor(rand() * 175) + 1;
      const createdAt = new Date(now.getTime() - daysAgo * 86400000 - Math.floor(rand() * 36000000));
      const id = makeObjectIdFromDate(createdAt, i + 10);

      // Distribuição mais realista: cartões mais antigos tendem a estar concluídos
      const roll = rand();
      let listIdx;
      if (daysAgo > 35) {
        listIdx = roll < 0.82 ? 4 : (roll < 0.92 ? 2 : 1);
      } else if (daysAgo > 14) {
        listIdx = roll < 0.56 ? 4 : (roll < 0.72 ? 3 : (roll < 0.88 ? 2 : 1));
      } else {
        listIdx = roll < 0.28 ? 4 : (roll < 0.5 ? 2 : (roll < 0.68 ? 3 : 0));
      }

      const list = lists[listIdx];
      const closed = i >= totalCards - 4;

      const memberIds = [];
      const primaryM = members[Math.floor(rand() * members.length)];
      if (rand() > 0.06) memberIds.push(primaryM.id);
      if (rand() > 0.72) {
        const secondM = members[Math.floor(rand() * members.length)];
        if (!memberIds.includes(secondM.id)) memberIds.push(secondM.id);
      }

      const labelIds = [];
      const l1 = labels[Math.floor(rand() * labels.length)];
      labelIds.push(l1.id);
      if (rand() > 0.58) {
        const l2 = labels[Math.floor(rand() * labels.length)];
        if (!labelIds.includes(l2.id)) labelIds.push(l2.id);
      }

      const hasDue = rand() > 0.16;
      const dueDate = hasDue ? new Date(createdAt.getTime() + (2 + Math.floor(rand() * 14)) * 86400000) : null;

      actions.push({
        id: `act_create_${i}`,
        type: 'createCard',
        date: createdAt.toISOString(),
        memberCreator: { fullName: primaryM.fullName, username: primaryM.username },
        data: { card: { id }, list: { id: lists[0].id, name: lists[0].name } }
      });

      let lastActivity = new Date(createdAt.getTime() + 3600000);
      if (listIdx > 0) {
        const progDate = new Date(createdAt.getTime() + (4 + Math.floor(rand() * 36)) * 3600000);
        const safeProg = progDate > now ? now : progDate;
        actions.push({
          id: `act_prog_${i}`,
          type: 'updateCard',
          date: safeProg.toISOString(),
          memberCreator: { fullName: primaryM.fullName, username: primaryM.username },
          data: {
            card: { id },
            listBefore: { id: lists[0].id, name: lists[0].name },
            listAfter: { id: lists[Math.min(listIdx, 2)].id, name: lists[Math.min(listIdx, 2)].name }
          }
        });
        lastActivity = safeProg;
      }

      if (listIdx === 4) {
        const resolveHours = 8 + Math.floor(rand() * 220);
        let doneDate = new Date(lastActivity.getTime() + resolveHours * 3600000);
        if (doneDate > now) doneDate = now;
        actions.push({
          id: `act_done_${i}`,
          type: 'updateCard',
          date: doneDate.toISOString(),
          memberCreator: { fullName: primaryM.fullName, username: primaryM.username },
          data: {
            card: { id },
            listBefore: { id: lists[2].id, name: lists[2].name },
            listAfter: { id: lists[4].id, name: lists[4].name }
          }
        });
        lastActivity = doneDate;
      }

      const cardTitle = `${titles[i % titles.length]} #${101 + i}`;
      cards.push({
        id,
        name: cardTitle,
        desc: `Chamado de exemplo gerado automaticamente para demonstração do painel.\nPrioridade operacional: ${l1.name}.`,
        closed,
        idList: list.id,
        idMembers: memberIds,
        idLabels: labelIds,
        due: dueDate ? dueDate.toISOString() : null,
        dueComplete: listIdx === 4,
        dateLastActivity: lastActivity.toISOString(),
        shortUrl: ''
      });

      if (rand() > 0.3) {
        const tpl = checklistsPool[i % checklistsPool.length];
        const checkItems = tpl.map((name, idx) => ({
          name,
          state: listIdx === 4 || (listIdx >= 2 && idx < Math.ceil(tpl.length / 2)) ? 'complete' : 'incomplete'
        }));
        checklists.push({
          id: `cl_${i}`,
          idCard: id,
          name: 'Etapas de execução',
          checkItems
        });
      }
    }

    return {
      name: 'Central de Chamados — Operações (Exemplo)',
      lists,
      members,
      labels,
      cards,
      checklists,
      actions
    };
  }

  /* ==================== UTILITÁRIOS ==================== */
  function getDateFromObjectId(id) {
    if (typeof id !== 'string' || id.length < 8) return null;
    const hex = id.substring(0, 8);
    if (!/^[0-9a-fA-F]{8}$/.test(hex)) return null;
    const seconds = parseInt(hex, 16);
    const date = new Date(seconds * 1000);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function makeObjectIdFromDate(date, seq) {
    const ts = Math.floor(date.getTime() / 1000).toString(16).padStart(8, '0');
    const tail = seq.toString(16).padStart(16, '0').slice(-16);
    return `${ts}${tail}`;
  }

  function parseDate(value) {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function isCardOverdue(card, now) {
    return card.statusGroup !== 'done' && !card.dueComplete && Boolean(card.dueDate) && card.dueDate < now;
  }

  function toMonthKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function fillMonthRange(startKey, endKey) {
    const [sy, sm] = startKey.split('-').map(Number);
    const [ey, em] = endKey.split('-').map(Number);
    const result = [];
    let y = sy;
    let m = sm;
    while (y < ey || (y === ey && m <= em)) {
      result.push(`${y}-${String(m).padStart(2, '0')}`);
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }
    return result;
  }

  function formatMonthLabel(key) {
    const [y, m] = key.split('-').map(Number);
    const d = new Date(y, m - 1, 1);
    const label = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
    return label.replace('.', '');
  }

  function toDateInputValue(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDate(date) {
    if (!date) return '—';
    return date.toLocaleDateString('pt-BR');
  }

  function formatDateTime(date) {
    if (!date) return '—';
    return `${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  }

  function formatDuration(hours) {
    if (hours < 24) {
      return `${Math.max(1, Math.round(hours))} h`;
    }
    const days = hours / 24;
    return `${days.toFixed(1).replace('.', ',')} d`;
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString('pt-BR');
  }

  function buildInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2);
    return `${parts[0][0]}${parts[parts.length - 1][0]}`;
  }

  function translateColorName(color) {
    const dict = {
      green: 'Verde',
      yellow: 'Amarelo',
      orange: 'Laranja',
      red: 'Vermelho',
      purple: 'Roxo',
      blue: 'Azul',
      sky: 'Azul claro',
      lime: 'Lima',
      pink: 'Rosa',
      black: 'Cinza escuro'
    };
    return dict[color] || (color ? String(color).replace(/_/g, ' ') : 'Etiqueta');
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
    } catch (_) {
      return '';
    }
  }

  function csvText(val) {
    const s = String(val ?? '');
    return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  }

  function csvCell(val) {
    const s = String(val ?? '');
    return `"${s.replace(/"/g, '""')}"`;
  }

  let toastTimer = null;
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 3400);
  }
})();