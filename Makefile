.PHONY: init up down restart status health logs doctor migrate seed test benchmark reconcile backup
init up down restart status health logs doctor migrate seed test benchmark reconcile backup:
	python3 main.py $@
