import { Button, Tabs } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { RootState, store } from 'renderer/redux/store';
import { workspaceSlice } from 'renderer/redux/workspace-slice';
import { saveWorkspaceDelay } from 'renderer/utils/persistence';
import RequestForm from './request-form';
import OpenedResourceTab from './opened-resource-tab';
import Variant from './variant';
import { OpenedTab } from 'types/opened-tab';
import './major-tabs.css';

/**
 * Opened resource content component props.
 */
type OpenedResourceContentProps = {openedTab: OpenedTab, tabIndex: number};

/**
 * The opened resource content component.
 */
function OpenedResourceContent({openedTab, tabIndex}: OpenedResourceContentProps) {
  if (!openedTab) {
    return;
  }

  switch (openedTab.type) {
    case 'request':
      return <RequestForm openedTab={openedTab} tabIndex={tabIndex}/>;

    case 'variant':
      return <Variant openedResource={openedTab}/>;
  }
}

/**
 * The opened resources component.
 */
export default function OpenedResources() {
  const dispatch = useDispatch();
  const openedTabs = useSelector((state: RootState) => state.workspace.openedTabs);
  const selectedIndex = useSelector((state: RootState) => state.workspace.selectedTabIndex ?? -1);
  const workspace = store.getState().workspace;
  const selectedId = workspace.openedTabs?.[selectedIndex]?.id;
  const tabsListRef = useRef<HTMLDivElement>(null);

  /**
   * Scrolls the tabs list to the active tab.
   */
  useEffect(() => {
    scrollToActiveTab();
  }, [selectedId]);

  /**
   * Handles new request button click.
   */
  function onNewRequestClick() {
    dispatch(workspaceSlice.actions.newRequest());
    saveWorkspaceDelay();
  }

  /**
   * Scrolls the tabs list element to the active tab.
   */
  function scrollToActiveTab() {
    const listElement = tabsListRef.current;

    if (listElement) {
      const tabElement = listElement.querySelector<HTMLElement>('[data-active=true]');

      if (tabElement) {
        tabElement.scrollIntoView({
          behavior: 'smooth',
          inline: 'nearest',
        });
      }
    }
  }

  return openedTabs?.length ?
    (
      <Tabs
        variant="none"
        classNames={{
          'list': 'major-tabs-list',
          'tab': 'major-tabs-tab'
        }}
        value={selectedId}
        onChange={id => {
          dispatch(workspaceSlice.actions.setSelectedTab(id));
          saveWorkspaceDelay();
        }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          minHeight: 0,
        }}
      >
        <Tabs.List
          ref={tabsListRef}
          style={{
            flexWrap: 'nowrap',
            overflowX: 'auto',
            overflowY: 'hidden',
            scrollbarWidth: 'none', // Hide scrollbar in Firefox
          }}
        >
          {
            openedTabs.map((openedTab, index) => (
              <OpenedResourceTab
                key={openedTab.id}
                index={index}
              />
            ))
          }

          <div
            style={{
              position: 'sticky',
              right: 0,
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--body-shade-1)',
              zIndex: 1,
            }}
          >
            <Button
              variant="transparent"
              color="dark"
              onClick={onNewRequestClick}
            >
              <IconPlus size="18"/>
            </Button>
          </div>
        </Tabs.List>

        {openedTabs.map((openedTab, index) => (
          <Tabs.Panel
            key={openedTab.id}
            value={openedTab.id}
            style={{
              flex: 1,
              minHeight: 0,
            }}
          >
            <OpenedResourceContent openedTab={openedTab} tabIndex={index}/>
          </Tabs.Panel>
        ))}
      </Tabs>
    ):
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }
      }>
        <Button
          leftSection={<IconPlus/>}
          onClick={onNewRequestClick}
        >
          New Request
        </Button>
      </div>
    )
}
