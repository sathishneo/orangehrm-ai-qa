pipeline {

    // NOTE: 'bat' steps require a Windows agent. On mixed-platform Jenkins,
    // pin the label explicitly, e.g.: agent { label 'windows' }
    agent any

    // Build parameters — Jenkins registers these on the first run with this
    // Jenkinsfile; until then the defaults below apply. After that first run
    // the job sidebar shows "Build with Parameters".
    parameters {
        choice(name: 'ENVIRONMENT',
               choices: ['qa', 'dev', 'preprod'],
               description: 'Target environment — selects the .env.<name> baseline consumed by utils/config.js.')
        choice(name: 'SUITE',
               choices: ['ALL', 'SMOKE', 'SANITY', 'REGRESSION'],
               description: 'Test tier — ALL runs the full suite; SMOKE/SANITY/REGRESSION map to --grep @smoke / @sanity / @regression.')
    }

    environment {
        // Marks CI mode for playwright.config.js (forbidOnly, retries, workers)
        CI = 'true'
        // Selects the .env.<name> baseline (dev | qa | preprod) via the
        // ENVIRONMENT build parameter; falls back to qa on the very first run
        // (before Jenkins has registered the parameters).
        ENVIRONMENT = "${params.ENVIRONMENT ?: 'qa'}"
        // Optional per-job overrides — real env vars beat the .env files:
        // ORANGEHRM_BASE_URL = 'https://opensource-demo.orangehrmlive.com'
        // ORANGEHRM_USERNAME = 'Admin'
        // ORANGEHRM_PASSWORD = 'admin123'
    }

    options {
        skipDefaultCheckout(true)

        // Prevent simultaneous builds
        disableConcurrentBuilds()

        timestamps()
        timeout(time: 30, unit: 'MINUTES')
    }

    stages {

        stage('Clean Previous Reports') {
            steps {
                bat '''
                    @echo off
                    for %%D in (playwright-report test-results reports allure-results allure-report) do (
                        if exist "%%D" (
                            rmdir /s /q "%%D"
                            if exist "%%D" exit /b 1
                        )
                    )
                '''
                script {
                    // Confirm successful cleanup
                    env.REPORT_CLEANUP_COMPLETE = 'true'
                }
            }
        }

        stage('Checkout') {
            steps {
                // Retrieve code from version control
                checkout scm
            }
        }

        stage('Verify Tools') {
            steps {
                bat 'node --version'
                bat 'npm.cmd --version'
                bat 'git --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm.cmd ci'
            }
        }

        stage('Install Browsers') {
            steps {
                bat 'npx.cmd playwright install chromium'
            }
        }

        stage('Execute Tests') {
            steps {
                script {
                    // Confirm test execution stage started
                    env.TEST_EXECUTION_STARTED = 'true'

                    // Map the SUITE parameter to a Playwright --grep filter:
                    //   ALL → full suite (no filter) · SMOKE / SANITY / REGRESSION
                    //   → --grep @smoke / @sanity / @regression
                    def suite = (params.SUITE ?: 'ALL').toString().toUpperCase()
                    def cmd = (suite == 'ALL') ? 'npx.cmd playwright test'
                                               : "npx.cmd playwright test --grep @${suite.toLowerCase()}"
                    echo "Suite: ${suite} | Command: ${cmd} | Environment: ${env.ENVIRONMENT}"
                    bat cmd
                }
            }
        }
    }

    post {

        always {

            script {

                // Prevent publishing reports from previous builds
                if (env.REPORT_CLEANUP_COMPLETE == 'true' &&
                    env.TEST_EXECUTION_STARTED == 'true') {

                    // Archive reports and failure evidence
                    archiveArtifacts(
                        artifacts: 'reports/**, test-results/**',
                        allowEmptyArchive: true
                    )

                    // Publish JUnit report (drives Jenkins test-trend graphs)
                    if (fileExists('test-results/junit.xml')) {
                        junit(
                            testResults: 'test-results/junit.xml'
                        )
                    } else {
                        echo 'JUnit results unavailable'
                    }

                    // Publish Playwright HTML report
                    if (fileExists('reports/html/index.html')) {
                        publishHTML(target: [
                            reportDir: 'reports/html',
                            reportFiles: 'index.html',
                            reportName: 'OrangeHRM Playwright Report',
                            keepAll: true,
                            alwaysLinkToLastBuild: true,
                            allowMissing: false
                        ])
                    } else {
                        echo 'Playwright HTML report unavailable'
                    }

                } else {
                    echo 'Report publishing skipped: cleanup failed or tests did not start.'
                }
            }

            echo 'Pipeline execution completed'
        }

        success {
            echo 'OrangeHRM automation execution successful'
        }

        failure {
            echo 'OrangeHRM automation execution failed'
        }

        unstable {
            echo 'Pipeline completed with issues'
        }

        aborted {
            echo 'Pipeline execution aborted'
        }
    }
}