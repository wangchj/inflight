import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  attachClosestEdge,
  extractClosestEdge
} from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { IconAlertCircle } from "@tabler/icons-react";
import { useState } from "react";
import { DropIndicator } from "@atlaskit/pragmatic-drag-and-drop-react-drop-indicator/box";
import { CloseButton, Group, Loader, Tabs } from "@mantine/core";
import { MouseEvent, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { workspaceSlice } from 'renderer/redux/workspace-slice';
import { OpenedTab } from "types/opened-tab";
import MethodIcon from "./method-icon";
import { IconCircleFilled, IconLayersSelected } from "@tabler/icons-react";
import { RootState } from "renderer/redux/store";
import {
  saveWorkspaceDelay
} from "renderer/utils/persistence";
import { Project } from "types/project";
import { closeTab } from "renderer/utils/close-tab";

type OpenedResourceTabProps = {
  index: number;
};

/**
 * The opened resource tab icon component.
 */
function TabIcon({openedTab}: {openedTab: OpenedTab}) {
  switch (openedTab.type) {
    case 'request':
      return <RequestTabIcon openedTab={openedTab}/>

    case 'variant':
      return <IconLayersSelected size="1em"/>
  }
}

/**
 * Request tab icon component.
 */
function RequestTabIcon({openedTab}: {openedTab: OpenedTab}) {
  const request = useSelector((state: RootState) => state.workspace.loadedRequests?.[openedTab.id]);
  const error = useSelector((state: RootState) => state.workspace.loadErrors?.[openedTab.id]);

  if (!request && !error) {
    return <Loader size={14}/>
  }

  if (error) {
    return <IconAlertCircle size={14} color="var(--mantine-color-red-7)"/>
  }
  return <MethodIcon method={request?.method}/>
}

/**
 * The opened resource tab label component.
 */
function TabLabel({project, openedTab}: {project: Project, openedTab: OpenedTab}) {
  let label;

  switch (openedTab.type) {
    case 'request':
      label = <RequestTabLabel openedTab={openedTab}/>
      break;

    case 'variant':
      const variant = project.variants?.[openedTab.id];
      label = variant?.name || '';
      break;
  }

  return (
    <div
      className="label"
      style={{overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: '1.5em'}}
    >{label}</div>
  )
}

/**
 * Request tab label text component.
 */
function RequestTabLabel({openedTab}: {openedTab: OpenedTab}) {
  const request = useSelector((state: RootState) => state.workspace.loadedRequests?.[openedTab.id]);
  const error = useSelector((state: RootState) => state.workspace.loadErrors?.[openedTab.id]);

  if (!request && !error) {
    return <>Loading ...</>
  }

  if (error) {
    return <>Uh oh</>
  }

  return <>{request?.name || request?.url || 'New Request'}</>
}

/**
 * Renders opened resource tab.
 */
export default function OpenedResourceTab({index} : OpenedResourceTabProps) {
  const project = useSelector((state: RootState) => state.project);
  const openedTab = useSelector((state: RootState) => state.workspace.openedTabs?.[index]);
  const dispatch = useDispatch();
  const ref = useRef(null);
  const [dragEdge, setDragEdge] = useState(null);

  /**
   * Support tab drag and drop.
   *
   * https://github.com/atlassian/pragmatic-drag-and-drop/blob/main/packages/documentation/examples/list.tsx
   */
  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    return combine(
      draggable({
        element,
        getInitialData() {
          return {index};
        },
        onDragStart({source}) {
          if (source?.data) {
            dispatch(workspaceSlice.actions.setSelectedTab(index));
            saveWorkspaceDelay();
          }
        },
      }),
      dropTargetForElements({
        element,
        getData({input, element}) {
          const data = {index};
          return attachClosestEdge(data, {input, element, allowedEdges: ['left', 'right']})
        },
        onDrag({source, self}) {
          if (source.data.index === undefined) {
              setDragEdge(null);
              return;
          }

          if (source.data.index === self.data.index) {
            setDragEdge(null);
            return;
          }

          const closestEdge = extractClosestEdge(self.data);

          if (closestEdge === 'left' && source.data.index as number + 1 === self.data.index) {
            setDragEdge(null);
            return;
          }

          if (closestEdge === 'right' && source.data.index as number - 1 === self.data.index) {
            setDragEdge(null);
            return;
          }

          setDragEdge(closestEdge);
        },
        onDragLeave() {
					setDragEdge(null);
				},
        onDrop({source, self}) {
          setDragEdge(null);

          if (!self.data || !source?.data) {
            return;
          }

          // Prevents a tree node to be dropped on a tab.
          if (source.data.index === undefined) {
            return;
          }

          if (self.data.index === source.data.index) {
            return;
          }

          const edge = extractClosestEdge(self.data);
          const fromIndex = source.data.index as number;
          const targetIndex = self.data.index as number;
          let toIndex: number;

          if (fromIndex < targetIndex) {
            switch (edge) {
              case 'left':
                toIndex = targetIndex - 1;
                break;
              case 'right':
                toIndex = targetIndex;
                break;
              default:
                toIndex = fromIndex;
            }
          }
          else {
            switch (edge) {
              case 'left':
                toIndex = targetIndex;
                break;
              case 'right':
                toIndex = targetIndex + 1;
                break;
              default:
                toIndex = fromIndex;
            }
          }

          if (fromIndex === toIndex) {
            return;
          }

          dispatch(workspaceSlice.actions.reorderResource({fromIndex, toIndex}));
          saveWorkspaceDelay();
        },
      })
    );
  }, [index]);

  if (!openedTab) {
    return;
  }

  return (
    <Tabs.Tab
      key={openedTab.id}
      value={openedTab.id}
      ref={ref}
      component="div"
    >
      <Group gap="lg" wrap="nowrap">

        <Group
          gap="xs"
          maw="20em"
          wrap="nowrap"
          style={{
            overflow: 'hidden'
          }}
        >
          <TabIcon openedTab={openedTab}/>
          <TabLabel project={project} openedTab={openedTab}/>
        </Group>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '18px',
            height: '18px',
            flex: '0 0 auto',
          }}
        >
          {openedTab.dirty &&
            <IconCircleFilled className="dot" size="0.75em" color="gray" opacity={0.4}/>
          }

          <CloseButton
            size="sm"
            m={0}
            onClick={async (event: MouseEvent) => {
              event.stopPropagation();
              closeTab(index);
            }}
          />
        </div>
      </Group>
      {dragEdge && <DropIndicator edge={dragEdge} gap="1px" type="terminal-no-bleed"/>}
    </Tabs.Tab>
  )

}
