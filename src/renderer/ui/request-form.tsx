import {
  Button,
  Group,
  Loader,
  Select,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { notifications } from '@mantine/notifications';
import { IconSend } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import Split from 'react-split-grid';
import RequestConfig from "./request-config";
import RequestOutput from "./request-output";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "renderer/redux/store";
import { workspaceSlice } from "renderer/redux/workspace-slice";
import { resultsSlice } from "renderer/redux/results-slice";
import * as Env from "renderer/utils/env";
import * as Persistence from "renderer/utils/persistence";
import { SaveRequestModal } from "./save-request-modal";
import { OpenedTab } from "types/opened-tab";
import Input from "./input";
import { historySlice } from "renderer/redux/history-slice";
import { saveHistory } from 'renderer/utils/persistence';
import { set } from 'renderer/utils/set';
import { updateRequest } from "renderer/utils/update-request";
import { isDirectoryProject } from "shared/is-directory-project";

interface RequestFormProps {
  openedTab: OpenedTab;
  tabIndex: number;
}

export default function RequestForm({openedTab, tabIndex}: RequestFormProps) {
  const id = openedTab.id;
  const project = useSelector((state: RootState) => state.project);
  const workspace = useSelector((state: RootState) => state.workspace);
  const request = useSelector((state: RootState) => state.workspace.loadedRequests?.[id]);
  const loadError = useSelector((state: RootState) => state.workspace.loadErrors?.[id]);
  const loaded = !!request || !!loadError;
  const [sending, setSending] = useState<boolean>(false);
  const [gridTemplateColumns, setGridTemplateColumns] = useState('1fr');
  const dispatch = useDispatch();
  const result = useSelector((state: RootState) => state.results)[openedTab.id];

  /**
   * Loads the request.
   */
  useEffect(() => {
    /**
     * If this tab is not the active tab, skip loading request.
     */
    if (workspace.selectedTabIndex !== tabIndex) {
      return;
    }

    // If the request is already loaded, don't load.
    if (loaded) {
      return;
    }

    loadRequest();
  });

  // Adjust split layout based on the result.
  useEffect(() => {
    if (result) {
      if (gridTemplateColumns === '1fr') {
        setGridTemplateColumns('1fr 4px 2fr');
      }
    }
    else {
      if (gridTemplateColumns !== '1fr') {
        setGridTemplateColumns('1fr');
      }
    }
  }, [result]);

  /**
   * Loads the request.
   */
  async function loadRequest() {
    const wsOpenedRequest = await loadWsOpenedRequest();

    if (wsOpenedRequest) {
      dispatch(workspaceSlice.actions.putLoadedRequest({id, request: wsOpenedRequest}));
    }
    else if (isDirectoryProject(project)) {
      loadRequestFromDirectoryProject();
    }
    else {
      loadRequestFromFileProject();
    }
  }

  /**
   * Loads workspace opened request.
   *
   * @returns The request object or undefined if the request can't be loaded.
   */
  async function loadWsOpenedRequest() {
    try {
      return await Persistence.openWsOpenedRequest(id);
    } catch (error) {}
  }

  /**
   * Loads the request from directory project and updates loaded requests.
   */
  async function loadRequestFromDirectoryProject() {
    try {
      const request = await Persistence.openProjectRequest(id);
      dispatch(workspaceSlice.actions.putLoadedRequest({id, request}));

      try {
        Persistence.saveWsOpenedRequest(id);
      } catch (error) {
        console.log("Unable to save workspace opened request", error);
      }
    } catch (error: any) {
      dispatch(workspaceSlice.actions.putLoadError({id, error}));
    }
  }

  /**
   * Loads the request from single file project and updates loaded requests.
   */
  async function loadRequestFromFileProject() {
    const request = project.requests?.[id];

    if (request) {
      dispatch(workspaceSlice.actions.putLoadedRequest({id, request}));

      try {
        Persistence.saveWsOpenedRequest(id);
      } catch (error) {
        console.log("Unable to save workspace opened request", error);
      }
    }
    else {
      dispatch(workspaceSlice.actions.putLoadError({
        id,
        error: new Error('Request does not exist.')
      }));
    }
  }

  /**
   * Handles Send button click event.
   */
  async function onSendClick() {
    notifications.clean();
    setSending(true);

    try {
      const resolved = Env.resolve(request);
      const resp = await window.bridge.sendRequest(resolved);
      dispatch(resultsSlice.actions.setResult({id, result: resp}));
      dispatch(historySlice.actions.pushRequest(resolved));
      saveHistory();
    }
    catch (error) {
      dispatch(resultsSlice.actions.deleteResult(id));
      notifications.show({
        id: 'sendRequest',
        color: 'orange',
        title: 'Unable to send request',
        message: (error instanceof Error ? error.message : String(error)),
        withBorder: true,
      });
    }

    setSending(false);
  }

  if (!loaded) {
    return (
      <div style={{height: '100%', display: 'flex', alignItems: 'center'}}>
        <div style={{width: '100%',  display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <Group><Loader /> Opening request</Group>
        </div>
      </div>
    )
  }

  if (loadError) {
    return (
      <div style={{height: '100%', display: 'flex', alignItems: 'center'}}>
        <div style={{width: '100%',  display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <Stack>
            <Title order={3}>Error opening request</Title>
            <Text>{loadError.message}</Text>
          </Stack>
        </div>
      </div>
    )
  }

  return (
    <Stack
      h="100%"
      gap={0}
      bg="var(--mantine-color-body)"
      style={{
        flex: 1,
        minHeight: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          width: '100%',
          alignItems: 'center',
          gap: 'var(--mantine-spacing-md)',
          padding: 'var(--mantine-spacing-md)',
          borderBottom: '1px solid var(--mantine-color-disabled)'
        }}
      >
        <div
          style={{
            display: 'flex',
            flexGrow: 1,
            flexShrink: 1,
            minWidth: 0,
            width: '100%',
            alignItems: 'center',
            gap: 'var(--mantine-spacing-xs)',
          }}
        >
          <Select
            style={{flexGrow: 0, width: '120px'}}
            data={['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']}
            value={request?.method}
            onChange={value => {
              if (value) {
                updateRequest(set, 'method', value);
              }
            }}
          />

          <Input
            value={request?.url}
            onChange={value => {
              updateRequest(set, 'url', value);
            }}
            placeholder="Request URL"
          />
        </div>

        <Button
          onClick={onSendClick}
          leftSection={sending ? <Loader size="xs" color="gray"/> : <IconSend size="1.4em"/>}
          style={{flexGrow: 0, flexShrink: 0}}
          disabled={sending}
        >
          Send
        </Button>

      </div>

      <Split
        cursor="ew-resize"
        // https://github.com/nathancahill/split/pull/728
        // @ts-ignore
        render={({getGridProps, getGutterProps}) => (
          <div className="request-split-grid" {...getGridProps()}>
            <RequestConfig request={request}/>
            {result && <div className="split-handle-request" {...getGutterProps('column', 1)}></div>}
            {result && <RequestOutput/>}
          </div>
        )}
        gridTemplateColumns={gridTemplateColumns}
        onDrag={(d, t, s) => setGridTemplateColumns(s)}
      />

      <SaveRequestModal/>
    </Stack>
  )
}
