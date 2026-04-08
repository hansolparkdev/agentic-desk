# phase1-sidebar — 피드백

## 수정 필요 항목

- [테스트] src/__tests__/agentRegistryStore.test.ts:27 — vi.mock factory 내부에서 최상위 변수 `mockCatalog`를 참조하고 있음. vi.mock은 파일 최상단으로 호이스팅되기 때문에 mockCatalog 초기화 전에 실행되어 ReferenceError 발생. 해결책: vi.mock factory 내부의 mockResolvedValue 인자를 인라인 객체 리터럴로 교체하거나, `vi.hoisted()`로 변수를 선언할 것.

- [타입] src/stores/agentRegistryStore.ts:20 — create<AgentRegistryState>((set, get) => ...) 에서 `get` 파라미터가 선언되었지만 실제 코드에서 사용되지 않음. TS6133 / no-unused-vars 오류. `_get`으로 이름을 바꾸거나 파라미터 자체를 제거할 것.

- [린트] backend/app/api/agents.py:50 — `f"에이전트를 해고했습니다."` 는 f-string이지만 플레이스홀더(`{}`)가 없음 (ruff F541). 불필요한 `f` 접두어를 제거하여 `"에이전트를 해고했습니다."` 로 수정할 것.

- [린트] backend/app/services/agent_registry.py:6 — `RiskLevel`이 임포트되었지만 코드 내에서 사용되지 않음 (ruff F401). 해당 임포트를 제거할 것.

- [린트] backend/tests/test_agent_registry.py:4 — `pytest`가 임포트되었지만 사용되지 않음 (ruff F401). 해당 임포트를 제거할 것.

- [린트] backend/tests/test_agents_api.py:4 — `pytest`가 임포트되었지만 사용되지 않음 (ruff F401). 해당 임포트를 제거할 것.
