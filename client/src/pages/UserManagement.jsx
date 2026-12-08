import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import {
  BlockRounded,
  CheckCircleOutlineRounded,
  ChevronLeftRounded,
  ChevronRightRounded,
  RefreshRounded,
  SearchRounded,
} from "@mui/icons-material";
import { GetEditors, SetEditorBlocked } from "../api";
import ConfirmationDialog from "../components/ConfirmationDialog";
import FeedbackToast from "../components/FeedbackToast";

const Page = styled.main`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 34px 30px 52px;
  background:
    radial-gradient(ellipse at 50% 0, #6e48bd18, transparent 48%),
    ${({ theme }) => theme.bg};

  @media (max-width: 600px) {
    padding: 24px 14px 36px;
  }
`;

const Content = styled.div`
  width: min(1180px, 100%);
  margin: 0 auto;
`;

const Header = styled.header`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 24px;

  span {
    color: #bca2ff;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
  }

  h1 {
    margin: 7px 0 7px;
    color: ${({ theme }) => theme.text_primary};
    font-size: clamp(29px, 4vw, 40px);
    letter-spacing: -1.6px;
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.text_secondary};
    font-size: 13px;
    line-height: 1.6;
  }
`;

const RefreshButton = styled.button`
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 12px;
  border: 1px solid #ffffff20;
  border-radius: 9px;
  color: #d7d2e3;
  background: #ffffff08;
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    border-color: #aa8bea;
    background: #885ed91a;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.6;
  }

  @media (max-width: 520px) {
    width: 38px;
    padding: 0;

    span {
      display: none;
    }
  }
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 20px;

  @media (max-width: 540px) {
    gap: 8px;
  }
`;

const SummaryCard = styled.div`
  padding: 14px 16px;
  border: 1px solid #ffffff14;
  border-radius: 12px;
  background: #1c1e27;

  span {
    display: block;
    color: #9c99a9;
    font-size: 10px;
  }

  strong {
    display: block;
    margin-top: 6px;
    color: #f0edf7;
    font-size: 21px;
    font-weight: 650;
  }

  @media (max-width: 540px) {
    padding: 11px;

    span {
      font-size: 9px;
    }

    strong {
      font-size: 18px;
    }
  }
`;

const TablePanel = styled.section`
  overflow: hidden;
  border: 1px solid #ffffff16;
  border-radius: 14px;
  background: #1b1c26;
  box-shadow: 0 12px 32px #00000020;
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 15px;
  border-bottom: 1px solid #ffffff12;
`;

const SearchBox = styled.label`
  display: flex;
  flex: 1 1 240px;
  align-items: center;
  gap: 8px;
  max-width: 390px;
  height: 38px;
  padding: 0 11px;
  border: 1px solid #ffffff1b;
  border-radius: 9px;
  color: #9290a1;
  background: #11121a;

  &:focus-within {
    border-color: #9c7ce7;
    box-shadow: 0 0 0 3px #8d6ce31c;
  }

  input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: none;
    color: #f0edf7;
    background: transparent;
    font: inherit;
    font-size: 11px;
  }

  input::placeholder {
    color: #858292;
  }
`;

const ToolbarControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 520px) {
    width: 100%;
    justify-content: space-between;
  }
`;

const SelectLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 7px;
  color: #9996a7;
  font-size: 10px;

  select {
    height: 36px;
    padding: 0 28px 0 10px;
    border: 1px solid #ffffff1b;
    border-radius: 8px;
    outline: none;
    color: #e8e4ef;
    background: #242530;
    font: inherit;
    font-size: 10px;
    cursor: pointer;
  }

  select:focus-visible {
    border-color: #9c7ce7;
  }
`;

const TableScroll = styled.div`
  width: 100%;
  overflow-x: auto;
`;

const UserTable = styled.table`
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
  text-align: left;

  th {
    height: 42px;
    padding: 0 16px;
    color: #9290a1;
    background: #ffffff04;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    white-space: nowrap;
  }

  td {
    height: 66px;
    padding: 9px 16px;
    border-top: 1px solid #ffffff0e;
    color: #d9d6e2;
    font-size: 11px;
    white-space: nowrap;
  }

  tbody tr {
    transition: background 0.15s ease;
  }

  tbody tr:hover {
    background: #ffffff05;
  }
`;

const Identity = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 200px;
`;

const Avatar = styled.div`
  display: grid;
  flex: 0 0 36px;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid #ffffff2b;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, #7350df, #d06fc2);
  font-size: 10px;
  font-weight: 700;
`;

const IdentityDetails = styled.div`
  min-width: 0;

  strong,
  span {
    display: block;
    overflow: hidden;
    max-width: 240px;
    text-overflow: ellipsis;
  }

  strong {
    color: #f0eef6;
    font-size: 11px;
    font-weight: 600;
  }

  span {
    margin-top: 3px;
    color: #9b98a8;
    font-size: 10px;
  }
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  border: 1px solid ${({ $blocked }) => ($blocked ? "#ff7d8d45" : "#53c99b40")};
  border-radius: 20px;
  color: ${({ $blocked }) => ($blocked ? "#ffb5bd" : "#8de1c1")};
  background: ${({ $blocked }) => ($blocked ? "#9e334414" : "#53c99b10")};
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-transform: uppercase;
`;

const ActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid ${({ $blocked }) => ($blocked ? "#53c99b45" : "#ff7d8d45")};
  border-radius: 8px;
  color: ${({ $blocked }) => ($blocked ? "#9ce7c9" : "#ffb5bd")};
  background: ${({ $blocked }) => ($blocked ? "#53c99b0c" : "#9e334414")};
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ $blocked }) => ($blocked ? "#53c99b1c" : "#9e334426")};
  }

  &:disabled {
    cursor: wait;
    opacity: 0.55;
  }
`;

const TableMessage = styled.div`
  padding: 34px 16px;
  color: ${({ $error }) => ($error ? "#ffb5bd" : "#aaa7b7")};
  font-size: 12px;
  text-align: center;
`;

const TableFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 55px;
  padding: 10px 15px;
  border-top: 1px solid #ffffff12;
  color: #a4a1b0;
  font-size: 10px;

  @media (max-width: 520px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

const PageControls = styled.div`
  display: flex;
  align-items: center;
  gap: 9px;

  button {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border: 1px solid #ffffff1b;
    border-radius: 8px;
    color: #dedbe7;
    background: #ffffff07;
    cursor: pointer;
  }

  button:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

const StatusMessage = styled.div`
  margin: 20px 0;
  padding: 15px;
  border: 1px solid #b35b6850;
  border-radius: 12px;
  color: #ffb5bd;
  background: #9e334414;
  font-size: 12px;

  button {
    margin-left: 8px;
    padding: 0;
    border: 0;
    color: inherit;
    background: none;
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
`;

const initials = (name) =>
  (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "E";

const formatDate = (date) => {
  if (!date) return "—";
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? "—"
    : parsedDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};

const UserManagement = () => {
  const [editors, setEditors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pendingEditor, setPendingEditor] = useState(null);
  const [updatingEditorId, setUpdatingEditorId] = useState("");
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    GetEditors()
      .then(({ data }) => {
        if (!active) return;
        if (!Array.isArray(data?.data)) {
          setEditors([]);
          setError("The editor list returned an unexpected response.");
          return;
        }
        setEditors(data.data);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError.response?.data?.message ||
            "The editor list couldn't load. Please try again."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const activeCount = editors.filter((editor) => !editor.isBlocked).length;
  const blockedCount = editors.length - activeCount;

  const filteredEditors = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return editors.filter((editor) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "blocked" && editor.isBlocked) ||
        (statusFilter === "active" && !editor.isBlocked);
      const matchesSearch =
        !normalizedSearch ||
        editor.name?.toLowerCase().includes(normalizedSearch) ||
        editor.email?.toLowerCase().includes(normalizedSearch);
      return matchesStatus && matchesSearch;
    });
  }, [editors, search, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredEditors.length / pageSize));
  const visibleEditors = filteredEditors.slice(
    (page - 1) * pageSize,
    page * pageSize
  );
  const firstResult = filteredEditors.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastResult = Math.min(page * pageSize, filteredEditors.length);

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, pageCount));
  }, [pageCount]);

  const updateBlockedStatus = async () => {
    if (!pendingEditor) return;
    setUpdatingEditorId(pendingEditor._id);
    try {
      const { data } = await SetEditorBlocked(
        pendingEditor._id,
        !pendingEditor.isBlocked
      );
      if (!data?.data?._id || typeof data.data.isBlocked !== "boolean") {
        throw new Error("The updated account status wasn't confirmed by the server.");
      }

      setEditors((currentEditors) =>
        currentEditors.map((editor) =>
          editor._id === data.data._id ? { ...editor, ...data.data } : editor
        )
      );
      setToast({
        open: true,
        severity: "success",
        message: data.data.isBlocked
          ? `${data.data.name} has been blocked.`
          : `${data.data.name} has been unblocked.`,
      });
      setPendingEditor(null);
    } catch (requestError) {
      setToast({
        open: true,
        severity: "error",
        message:
          requestError.response?.data?.message ||
          requestError.message ||
          "The account status couldn't be changed.",
      });
    } finally {
      setUpdatingEditorId("");
    }
  };

  const willBlock = pendingEditor && !pendingEditor.isBlocked;

  return (
    <Page>
      <Content>
        <Header>
          <div>
            <span>Administrator workspace</span>
            <h1>User Management</h1>
            <p>Review registered Editor accounts and control their access.</p>
          </div>
          <RefreshButton
            type="button"
            title="Refresh editor list"
            aria-label="Refresh editor list"
            disabled={loading}
            onClick={() => setLoadAttempt((attempt) => attempt + 1)}
          >
            <RefreshRounded style={{ fontSize: 17 }} />
            <span>Refresh</span>
          </RefreshButton>
        </Header>

        <SummaryGrid aria-label="Editor account totals">
          <SummaryCard>
            <span>Total editors</span>
            <strong>{editors.length}</strong>
          </SummaryCard>
          <SummaryCard>
            <span>Active</span>
            <strong>{activeCount}</strong>
          </SummaryCard>
          <SummaryCard>
            <span>Blocked</span>
            <strong>{blockedCount}</strong>
          </SummaryCard>
        </SummaryGrid>

        {error ? (
          <StatusMessage role="alert">
            {error}
            <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
              Retry
            </button>
          </StatusMessage>
        ) : (
          <TablePanel aria-label="Editor accounts">
            <Toolbar>
              <SearchBox>
                <SearchRounded style={{ fontSize: 17 }} />
                <input
                  type="search"
                  aria-label="Search editors"
                  placeholder="Search by name or email"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
              </SearchBox>
              <ToolbarControls>
                <SelectLabel>
                  Status
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="all">All statuses</option>
                    <option value="active">Active</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </SelectLabel>
                <SelectLabel>
                  Rows
                  <select
                    aria-label="Rows per page"
                    value={pageSize}
                    onChange={(event) => {
                      setPageSize(Number(event.target.value));
                      setPage(1);
                    }}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                </SelectLabel>
              </ToolbarControls>
            </Toolbar>

            <TableScroll>
              <UserTable>
                <thead>
                  <tr>
                    <th scope="col">Editor</th>
                    <th scope="col">Account status</th>
                    <th scope="col">Registered</th>
                    <th scope="col">Account controls</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4">
                        <TableMessage role="status">Loading Editor accounts…</TableMessage>
                      </td>
                    </tr>
                  ) : visibleEditors.length === 0 ? (
                    <tr>
                      <td colSpan="4">
                        <TableMessage>
                          {editors.length === 0
                            ? "No Editor accounts have registered yet."
                            : "No Editors match these search and filter settings."}
                        </TableMessage>
                      </td>
                    </tr>
                  ) : (
                    visibleEditors.map((editor) => (
                      <tr key={editor._id}>
                        <td>
                          <Identity>
                            <Avatar aria-hidden="true">{initials(editor.name)}</Avatar>
                            <IdentityDetails>
                              <strong>{editor.name}</strong>
                              <span>{editor.email}</span>
                            </IdentityDetails>
                          </Identity>
                        </td>
                        <td>
                          <StatusBadge $blocked={editor.isBlocked}>
                            {editor.isBlocked ? (
                              <BlockRounded style={{ fontSize: 12 }} />
                            ) : (
                              <CheckCircleOutlineRounded style={{ fontSize: 12 }} />
                            )}
                            {editor.isBlocked ? "Blocked" : "Active"}
                          </StatusBadge>
                        </td>
                        <td>{formatDate(editor.createdAt)}</td>
                        <td>
                          <ActionButton
                            type="button"
                            title={editor.isBlocked ? "Unblock Editor" : "Block Editor"}
                            aria-label={`${editor.isBlocked ? "Unblock" : "Block"} ${editor.name}`}
                            $blocked={editor.isBlocked}
                            disabled={updatingEditorId === editor._id}
                            onClick={() => setPendingEditor(editor)}
                          >
                            {editor.isBlocked ? (
                              <CheckCircleOutlineRounded style={{ fontSize: 14 }} />
                            ) : (
                              <BlockRounded style={{ fontSize: 14 }} />
                            )}
                            {editor.isBlocked ? "Unblock" : "Block"}
                          </ActionButton>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </UserTable>
            </TableScroll>

            <TableFooter>
              <span>
                {loading
                  ? "Loading accounts…"
                  : `Showing ${firstResult}–${lastResult} of ${filteredEditors.length} editors`}
              </span>
              <PageControls aria-label="Editor table pagination">
                <span>Page {page} of {pageCount}</span>
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                >
                  <ChevronLeftRounded fontSize="small" />
                </button>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={page >= pageCount || loading}
                  onClick={() =>
                    setPage((currentPage) => Math.min(pageCount, currentPage + 1))
                  }
                >
                  <ChevronRightRounded fontSize="small" />
                </button>
              </PageControls>
            </TableFooter>
          </TablePanel>
        )}
      </Content>

      <ConfirmationDialog
        open={Boolean(pendingEditor)}
        title={willBlock ? "Block this Editor?" : "Unblock this Editor?"}
        message={
          willBlock
            ? `${pendingEditor?.name} will lose access immediately, including any active signed-in session. You can unblock this account later.`
            : `${pendingEditor?.name} will be able to sign in and use their account again.`
        }
        confirmLabel={willBlock ? "Block Editor" : "Unblock Editor"}
        busyLabel={willBlock ? "Blocking…" : "Unblocking…"}
        busy={Boolean(updatingEditorId)}
        onCancel={() => setPendingEditor(null)}
        onConfirm={updateBlockedStatus}
      />
      <FeedbackToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() =>
          setToast((currentToast) => ({ ...currentToast, open: false }))
        }
      />
    </Page>
  );
};

export default UserManagement;
